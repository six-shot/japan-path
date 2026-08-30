"use client";

import { useEffect } from "react";
import { huntOne, wait } from "@/lib/client-hunt";
import { livePages } from "@/lib/live-pages";
import { store } from "@/lib/storage";

const PAGE_GAP_MS = 2500;
let loopStarted = false;

export function LiveSync() {
  useEffect(() => {
    if (loopStarted) return undefined;
    loopStarted = true;
    let stopped = false;

    async function loop() {
      const seed = livePages();
      let index = 0;
      while (!stopped) {
        let item = seed[index];
        if (item) index += 1;
        else {
          const nextUrl = store.queue().find((url) => !store.seen().includes(url));
          if (nextUrl) {
            store.saveQueue(store.queue().filter((url) => url !== nextUrl));
            item = { id: nextUrl, title: nextUrl.replace(/^https?:\/\//, ""), url: nextUrl };
          }
        }
        if (!item) {
          store.saveLive({ running: false, lastAt: new Date().toISOString(), lastTitle: "", lastSummary: "round finished" });
          await wait(12000);
          continue;
        }
        if (store.seen().includes(item.url)) continue;
        store.saveSeen([...store.seen(), item.url]);
        store.saveLive({ running: true, lastAt: new Date().toISOString(), lastTitle: item.title, lastSummary: "reading" });
        try {
          const result = await huntOne(item);
          store.saveLive({
            running: true,
            lastAt: new Date().toISOString(),
            lastTitle: item.title,
            lastSummary: "error" in result ? result.error : result.summary,
          });
        } catch (error) {
          store.saveLive({
            running: true,
            lastAt: new Date().toISOString(),
            lastTitle: item.title,
            lastSummary: String(error),
          });
        }
        await wait(PAGE_GAP_MS);
      }
    }

    void loop();
    return () => {
      stopped = true;
      loopStarted = false;
    };
  }, []);

  return null;
}
