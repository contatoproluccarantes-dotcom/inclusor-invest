import { BackendError, clone, createId, nowIso } from "../local/store";
import inclusorChat from "./inclusor_chat.json";

// Conversational agents with tool access to the app's collections.
// Each agent is described by a JSON file (instructions + allowed operations);
// the loop below lets the model read and write those collections on the
// user's behalf until it produces a final answer.

const AGENTS = { [inclusorChat.name]: inclusorChat };
const MAX_STEPS = 10;
const CONVERSATIONS_KEY = "agents:conversations";

function entitySchemaForTools(schema) {
  const properties = clone(schema?.properties || {});
  return { type: "object", properties };
}

function buildTools(agent, schemas) {
  const tools = [];
  for (const config of agent.tool_configs || []) {
    const name = config.entity_name;
    const ops = config.allowed_operations || [];
    const schema = schemas[name];
    if (ops.includes("read")) {
      tools.push({
        name: `read_${name}`,
        description: `Lê registros de ${name}. Use "query" para filtrar por campos (igualdade simples).`,
        input_schema: {
          type: "object",
          properties: {
            query: { type: "object", description: "Filtro por campos, ex.: {\"status\": \"active\"}" },
            limit: { type: "number" },
          },
        },
      });
    }
    if (ops.includes("create")) {
      tools.push({
        name: `create_${name}`,
        description: `Cria um registro de ${name} para o usuário atual.`,
        input_schema: {
          type: "object",
          properties: { data: entitySchemaForTools(schema) },
          required: ["data"],
        },
      });
    }
    if (ops.includes("update")) {
      tools.push({
        name: `update_${name}`,
        description: `Atualiza um registro existente de ${name} pelo id.`,
        input_schema: {
          type: "object",
          properties: { id: { type: "string" }, data: entitySchemaForTools(schema) },
          required: ["id", "data"],
        },
      });
    }
  }
  return tools;
}

// Collections the user owns are scoped to them; shared catalogues (assets) are not.
const SHARED_COLLECTIONS = new Set(["Asset"]);

async function runTool(toolName, input, { entities, user }) {
  const [op, ...rest] = toolName.split("_");
  const entityName = rest.join("_");
  const entity = entities[entityName];
  if (!entity) throw new BackendError(`Coleção desconhecida: ${entityName}`, 400);
  const scope = SHARED_COLLECTIONS.has(entityName) ? {} : { created_by_id: user.id };

  if (op === "read") {
    const rows = await entity.filter({ ...(input?.query || {}), ...scope }, "-updated_date", input?.limit || 50);
    return rows;
  }
  if (op === "create") {
    return entity.create(input?.data || {});
  }
  if (op === "update") {
    const current = await entity.get(input.id);
    if (!SHARED_COLLECTIONS.has(entityName) && current.created_by_id !== user.id) {
      throw new BackendError("Registro de outro usuário", 403);
    }
    return entity.update(input.id, input?.data || {});
  }
  throw new BackendError(`Operação não suportada: ${op}`, 400);
}

export function createAgents({ storage, bus, entities, auth, schemas, callModel }) {
  const readAll = () => storage.read(CONVERSATIONS_KEY, []);
  const writeAll = (rows) => storage.write(CONVERSATIONS_KEY, rows);
  const channel = (id) => `conversation:${id}`;

  const save = (conversation) => {
    const rows = readAll();
    const index = rows.findIndex((c) => c.id === conversation.id);
    const next = { ...conversation, updated_date: nowIso() };
    if (index === -1) rows.push(next);
    else rows[index] = next;
    writeAll(rows);
    bus.emit(channel(conversation.id), clone(next));
    return clone(next);
  };

  const requireUser = () => {
    const user = auth.currentUser();
    if (!user) throw new BackendError("Autenticação necessária", 401);
    return user;
  };

  async function respond(conversationId) {
    const user = requireUser();
    let conversation = readAll().find((c) => c.id === conversationId);
    const agent = AGENTS[conversation.agent_name];
    const tools = buildTools(agent, schemas);
    const system = `${agent.instructions}

CONTEXTO DA SESSÃO:
- Data de hoje: ${new Date().toISOString().slice(0, 10)}.
- Usuário: ${user.full_name || ""} (${user.email}).
- Registros que você criar pertencem a este usuário. Leia antes de criar para não duplicar perfis ou carteiras.`;

    // Only the visible text of earlier turns is replayed to the model.
    const messages = conversation.messages
      .filter((m) => m.content)
      .map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content }));

    const textParts = [];
    for (let step = 0; step < MAX_STEPS; step++) {
      const response = await callModel({ system, messages, tools, max_tokens: 4096 });
      const blocks = response.content || [];
      for (const b of blocks) if (b.type === "text" && b.text.trim()) textParts.push(b.text.trim());

      const toolUses = blocks.filter((b) => b.type === "tool_use");
      if (response.stop_reason !== "tool_use" || toolUses.length === 0) break;

      messages.push({ role: "assistant", content: blocks });
      const results = [];
      for (const use of toolUses) {
        try {
          const output = await runTool(use.name, use.input, { entities, user });
          results.push({ type: "tool_result", tool_use_id: use.id, content: JSON.stringify(output).slice(0, 60000) });
        } catch (error) {
          results.push({ type: "tool_result", tool_use_id: use.id, content: `Erro: ${error.message}`, is_error: true });
        }
      }
      messages.push({ role: "user", content: results });
    }

    conversation = readAll().find((c) => c.id === conversationId);
    const reply = textParts.join("\n\n") || "Pronto! Registrei suas informações. Quer continuar?";
    save({
      ...conversation,
      messages: [...conversation.messages, { id: createId(), role: "assistant", content: reply, created_date: nowIso() }],
    });
  }

  return {
    async listConversations({ agent_name } = {}) {
      const user = requireUser();
      return clone(
        readAll()
          .filter((c) => c.created_by_id === user.id && (!agent_name || c.agent_name === agent_name))
          .sort((a, b) => b.created_date.localeCompare(a.created_date))
      );
    },

    async getConversation(id) {
      const user = requireUser();
      const conversation = readAll().find((c) => c.id === id && c.created_by_id === user.id);
      if (!conversation) throw new BackendError("Conversa não encontrada", 404);
      return clone(conversation);
    },

    async createConversation({ agent_name, metadata = {} } = {}) {
      const user = requireUser();
      if (!AGENTS[agent_name]) throw new BackendError(`Agente desconhecido: ${agent_name}`, 404);
      return save({
        id: createId(),
        agent_name,
        metadata,
        messages: [],
        created_by_id: user.id,
        created_date: nowIso(),
      });
    },

    subscribeToConversation(id, callback) {
      return bus.on(channel(id), callback);
    },

    async addMessage(conversation, message) {
      requireUser();
      const current = readAll().find((c) => c.id === conversation.id);
      if (!current) throw new BackendError("Conversa não encontrada", 404);
      const userMessage = { id: createId(), ...message, created_date: nowIso() };
      save({ ...current, messages: [...current.messages, userMessage] });

      // The reply arrives through subscribeToConversation, like a live chat.
      respond(conversation.id).catch((error) => {
        const latest = readAll().find((c) => c.id === conversation.id);
        if (!latest) return;
        save({
          ...latest,
          messages: [
            ...latest.messages,
            {
              id: createId(),
              role: "assistant",
              content: `Não consegui responder agora. ${error.message || ""}`.trim(),
              created_date: nowIso(),
            },
          ],
        });
      });
      return clone(userMessage);
    },
  };
}
