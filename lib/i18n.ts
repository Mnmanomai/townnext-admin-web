import { createT } from "@townnext/shared";
import en from "@/messages/en.json";
import th from "@/messages/th.json";

export const t = createT<typeof en>({ th, en });
