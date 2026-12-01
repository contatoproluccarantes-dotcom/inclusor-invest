import { BackendError } from "../local/store";

const FIELDS = [
  "slide1_heading", "slide1_body", "slide1_image_url",
  "slide2_heading", "slide2_body", "slide2_image_url",
  "slide3_heading", "slide3_body", "slide3_image_url",
];

// Welcome carousel copy, editable by the admin from Configurações.
export async function getWelcomeContent(_payload, { entities }) {
  const contents = await entities.WelcomeContent.list("-created_date", 1);
  return { content: contents[0] || null };
}

export async function saveWelcomeContent(payload = {}, { entities, user }) {
  if (!user) throw new BackendError("Unauthorized", 401);
  if (user.role !== "admin") throw new BackendError("Forbidden — apenas administradores podem editar", 403);

  const data = Object.fromEntries(FIELDS.map((field) => [field, payload[field] || ""]));
  const contents = await entities.WelcomeContent.list("-created_date", 1);
  const content = contents.length > 0
    ? await entities.WelcomeContent.update(contents[0].id, data)
    : await entities.WelcomeContent.create(data);
  return { content };
}
