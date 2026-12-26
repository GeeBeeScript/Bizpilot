import "server-only"

import { OpenAI } from "openai"

export const openai = new OpenAI()
export const MODEL = 'gpt-6-luna'