import type { MediaItem } from "@/lib/media/types";
import type { InteractiveExperienceId, TemplatePalette } from "@/lib/catalog/types";

/**
 * The data every interactive page template receives. Deliberately a narrow
 * projection of the reveal content so templates never touch repos, cookies or
 * secrets — they render what they are given and nothing else.
 */
export interface ExperienceContent {
  wishId: string;
  receiverName: string;
  title: string;
  message: string;
  bonusNote: string | null;
  milestoneDate: string | null;
  milestoneLabel: string | null;
  secretScratchMessage: string | null;
  giftVoucherCode: string | null;
  category: string;
  palette: TemplatePalette;
  photos: MediaItem[];
  /** Called when the experience's own opening ritual completes. */
  onOpened?: () => void;
}

export type ExperienceComponent = React.ComponentType<{
  content: ExperienceContent;
}>;

export type ExperienceRegistry = Record<InteractiveExperienceId, ExperienceComponent>;
