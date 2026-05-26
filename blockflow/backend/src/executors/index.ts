import { trigger_schedule } from "./trigger_schedule";
import { trigger_webhook } from "./trigger_webhook";
import { trigger_email } from "./trigger_email";
import { action_http } from "./action_http";
import { action_email } from "./action_email";
import { action_slack } from "./action_slack";
import { ai_summarise } from "./ai_summarise";
import { ai_classify } from "./ai_classify";
import { ai_generate } from "./ai_generate";
import { logic_if } from "./logic_if";
import { logic_loop } from "./logic_loop";
import { logic_filter } from "./logic_filter";
import { BlockExecutor } from "./types";

export const executorsRegistry: Record<string, BlockExecutor> = {
  trigger_schedule,
  trigger_webhook,
  trigger_email,
  action_http,
  action_email,
  action_slack,
  ai_summarise,
  ai_classify,
  ai_generate,
  logic_if,
  logic_loop,
  logic_filter,
};

export * from "./types";
