/**
 * TRUTHCLAW TELEGRAM PUBLISHER
 * ============================
 * Publishes concise, evidence-bounded TruthClaw project updates to Telegram.
 *
 * KEY CONCEPTS:
 * - Telegram is the first external channel for TruthClaw's multi-channel story.
 * - Publishing depends on persisted Convex project data rather than seed-only UI state.
 * - Missing Telegram credentials should fail cleanly instead of pretending success.
 *
 * USAGE:
 * - The UI can call `publishProjectToTelegram` via `useAction`.
 * - The agent-facing HTTP API can proxy the same action after project updates are persisted.
 *
 * MEMORY REFERENCES:
 * - MEM-0144
 */

import { v } from "convex/values";

import { api } from "./_generated/api";
import { internalAction } from "./_generated/server";
import { buildTelegramMessage } from "./telegram_message";

interface TelegramApiResponse {
  ok?: boolean;
  description?: string;
}

type TelegramPublishResult =
  | {
      ok: true;
      projectId: string;
    }
  | {
      ok: false;
      reason: "project_not_found" | "telegram_not_configured" | "telegram_request_failed";
      detail?: string;
    };

type TelegramProjectView = {
  country: string;
  title: string;
  sdg: string;
  status: string;
  confidence: string;
  claimText: string;
  evidence: Array<{
    label: string;
    href?: string;
    value?: string;
  }>;
};

function getTelegramCredentials(overrideChatId?: string): {
  botToken: string | null;
  chatId: string | null;
} {
  const botToken = process.env.TELEGRAM_BOT_TOKEN ?? null;
  const chatId = overrideChatId ?? process.env.TELEGRAM_CHAT_ID ?? null;
  return { botToken, chatId };
}

export const publishProjectToTelegram = internalAction({
  args: {
    projectId: v.string(),
    chatId: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<TelegramPublishResult> => {
    const project: TelegramProjectView | null = await ctx.runQuery(api.projects.getProjectView, {
      projectId: args.projectId,
    });

    if (!project) {
      return {
        ok: false,
        reason: "project_not_found",
      };
    }

    const { botToken, chatId } = getTelegramCredentials(args.chatId);
    if (!botToken || !chatId) {
      return {
        ok: false,
        reason: "telegram_not_configured",
      };
    }

    try {
      const response: Response = await fetch(
        `https://api.telegram.org/bot${botToken}/sendMessage`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify({
            chat_id: chatId,
            text: buildTelegramMessage(project),
          }),
        },
      );

      const payload = (await response.json()) as TelegramApiResponse;
      if (!response.ok || payload.ok !== true) {
        return {
          ok: false,
          reason: "telegram_request_failed",
          detail: payload.description ?? `HTTP ${response.status}`,
        };
      }

      return {
        ok: true,
        projectId: args.projectId,
      };
    } catch (error) {
      return {
        ok: false,
        reason: "telegram_request_failed",
        detail: error instanceof Error ? error.message : "Unknown Telegram publish failure.",
      };
    }
  },
});
