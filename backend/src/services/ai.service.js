const { GoogleGenAI } = require('@google/genai');
const env = require('../config/env');
const { systemPrompt, memoryPrompt } = require('../prompts/assistant.prompt');

let ai;
if (env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
} else {
  console.warn('WARNING: GEMINI_API_KEY is not set. AI operations will fail.');
}

const { tools } = require('../ai/tool.registry');
const reportsDbService = require('../database-agent/reports-db.service');

const aiService = {
  /**
   * Main chat function for generating responses
   */
  generateResponse: async (message, conversationHistory = [], memories = []) => {
    if (!ai) throw new Error('AI not initialized - missing API key');

    // Build context with memories
    let context = systemPrompt;
    if (memories.length > 0) {
      context += '\n\nHere are some things you know about the user:\n';
      memories.forEach(m => {
        context += `- ${m.memory_key}: ${m.memory_value}\n`;
      });
    }

    context += '\n\nYou also have access to a secondary Database Agent. Use it if the user asks about the "reports" database or requests (requests table). If creating a request, use createRequest.';

    // Prepare contents
    const contents = [];

    // Add history
    for (const msg of conversationHistory) {
      contents.push({
        role: msg.role === 'ai' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      });
    }

    // Add current message
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    try {
      let currentContents = [...contents];
      let aiResponse;
      let finalUIComponent = null;

      // Tool calling loop
      for (let i = 0; i < 5; i++) {
        aiResponse = await ai.models.generateContent({
          model: 'gemini-3.6-flash',
          contents: currentContents,
          config: {
            systemInstruction: context,
            temperature: 0.7,
            tools: tools
          }
        });

        if (aiResponse.functionCalls && aiResponse.functionCalls.length > 0) {
          const call = aiResponse.functionCalls[0];
          const toolName = call.name;
          const args = call.args;

          // Push the AI's exact tool request (with thought_signatures) to contents
          currentContents.push(aiResponse.candidates[0].content);

          // Handle Write Tools (Confirmation required)
          if (toolName === 'createRequest') {
            return {
              text: "I am ready to create this request. Please review and confirm the details below.",
              uiComponent: {
                type: 'ConfirmationCard',
                tool: toolName,
                params: args
              }
            };
          }

          // Handle Read Tools
          let toolResult = {};
          try {
            if (toolName === 'getDatabaseInfo') toolResult = await reportsDbService.getDatabaseInfo();
            else if (toolName === 'getTableInfo') toolResult = await reportsDbService.getTableInfo(args.tableName);
            else if (toolName === 'countRecords') toolResult = await reportsDbService.countRecords(args.tableName);
            else if (toolName === 'searchRecords') {
              toolResult = await reportsDbService.searchRecords(args.tableName, args.limit);
              finalUIComponent = { type: 'DataTable', data: toolResult.rows };
            }
            else { toolResult = { success: false, error: 'Tool not implemented.' }; }
          } catch (e) {
            toolResult = { success: false, error: e.message };
          }

          // Return tool result to Gemini
          currentContents.push({
            role: 'user',
            parts: [{
              functionResponse: {
                name: toolName,
                response: toolResult
              }
            }]
          });

        } else {
          break;
        }
      }

      let finalAiText = "";
      try {
        finalAiText = aiResponse.text || "Here is the data from the database:";
      } catch (e) {
        finalAiText = "Here is the data from the database:";
      }

      return {
        text: finalAiText,
        uiComponent: finalUIComponent
      };
    } catch (error) {
      console.error('Error generating AI response:', error);
      throw error;
    }
  },

  /**
   * Analyze message for persistent memories
   */
  extractMemory: async (message) => {
    if (!ai) return null;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [
          { role: 'user', parts: [{ text: `User message: "${message}"` }] }
        ],
        config: {
          systemInstruction: memoryPrompt,
          responseMimeType: "application/json",
          temperature: 0.1, // Low temp for more deterministic extraction
        }
      });

      const resultText = response.text;
      const parsed = JSON.parse(resultText);

      if (parsed && parsed.shouldRemember) {
        return parsed;
      }
      return null;
    } catch (error) {
      console.error('Error extracting memory:', error);
      return null;
    }
  }
};

module.exports = aiService;
