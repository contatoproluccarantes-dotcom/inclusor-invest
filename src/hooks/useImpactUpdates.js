import { useState, useEffect } from "react";
import { backend } from "@/api/client";

export function useImpactUpdates(userId) {
  const [latestPayload, setLatestPayload] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    if (!userId) return;

    backend.entities.SuperAgentPayload.filter({ user_id: userId }, "-created_date", 1)
      .then((payloads) => {
        if (payloads.length > 0) {
          setLatestPayload(payloads[0]);
          setLastUpdate(new Date(payloads[0].created_date));
          setIsLive(true);
        }
      })
      .catch(() => {});

    const unsubscribe = backend.entities.SuperAgentPayload.subscribe((event) => {
      if (event.type === "create" && event.data.user_id === userId) {
        setLatestPayload(event.data);
        setLastUpdate(new Date());
      }
    });
    return unsubscribe;
  }, [userId]);

  return { latestPayload, lastUpdate, isLive };
}