import { Flame, HelpCircle, ImageIcon, MessageSquareText, Music2, SlidersVertical } from "@/components/ui/icons";
import type { PostType } from "@/types";

export const postTypes: Record<PostType, { label: string; icon: typeof Flame; prompt: string }> = {
  discussion: { label: "Discussion", icon: MessageSquareText, prompt: "What do you want to talk about?" },
  review: { label: "Review", icon: SlidersVertical, prompt: "What did you hear?" },
  recommendation: { label: "Recommendation", icon: Music2, prompt: "What should people hear, and why?" },
  "hot-take": { label: "Hot take", icon: Flame, prompt: "Say it. Then defend it." },
  question: { label: "Question", icon: HelpCircle, prompt: "What do you want to know?" },
  image: { label: "Photo", icon: ImageIcon, prompt: "Tell people what they are looking at." },
};
