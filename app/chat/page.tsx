import { Metadata } from "next";
import ChatWorkspace from "./ChatWorkspace";

export const metadata: Metadata = {
  title: "Chat",
  description: "Thoughtful group conversations in Sophia Circle.",
};

export default function ChatPage() {
  return <ChatWorkspace />;
}
