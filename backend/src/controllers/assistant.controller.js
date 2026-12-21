const aiService = require('../services/ai.service');
const memoryService = require('../services/memory.service');
const conversationService = require('../services/conversation.service');

module.exports = {
  chat: async (request, reply) => {
    try {
      const { conversationId, message, language = 'auto' } = request.body;
      const userId = request.user?.id || 1; // Hardcoded for now until auth is fully integrated

      if (!message) {
        return reply.status(400).send({ success: false, error: 'Message is required' });
      }

      let convId = conversationId;

      // 1. If no conversationId, create a new one
      if (!convId) {
        const title = message.substring(0, 30) + '...';
        const newConv = await conversationService.createConversation(userId, title);
        convId = newConv.id;
      } else {
        // Verify conversation belongs to user
        const conv = await conversationService.getConversationById(convId, userId);
        if (!conv) {
          return reply.status(404).send({ success: false, error: 'Conversation not found' });
        }
      }

      // 2. Save user message to DB
      await conversationService.addMessage(convId, 'user', message, language, 'text');

      // 3. Extract Memory (Async, non-blocking if possible, but let's await for simplicity)
      const memoryResult = await aiService.extractMemory(message);
      if (memoryResult && memoryResult.shouldRemember) {
        await memoryService.addMemory(
          userId,
          memoryResult.key,
          memoryResult.value,
          memoryResult.type || 'general',
          1, // importance
          1.0, // confidence
          convId // conversationId
        );
      }

      // 4. Get conversation history (last 10 messages)
      const allMessages = await conversationService.getMessagesByConversation(convId);
      const history = allMessages.slice(-10);

      // 5. Get user memories
      const memories = await memoryService.getMemoriesByUser(userId);

      // 6. Handle tool execution confirmation or normal chat
      let aiResponseText = "";
      let uiComponent = null;

      if (request.body.tool_execution) {
        const reportsDbService = require('../database-agent/reports-db.service');
        let result;
        const toolParams = request.body.tool_execution.params;

        if (request.body.tool_execution.tool === 'createRequest') {
          result = await reportsDbService.createRequest(toolParams.type, toolParams.description);
        }

        const sysMsg = `System: The user confirmed execution of ${request.body.tool_execution.tool}. The database returned: ${JSON.stringify(result)}. Please tell the user the outcome in a friendly way.`;

        const aiResponse = await aiService.generateResponse(sysMsg, history, memories);
        aiResponseText = aiResponse.text;
        uiComponent = aiResponse.uiComponent;
      } else {
        const aiResponse = await aiService.generateResponse(message, history, memories);
        aiResponseText = aiResponse.text;
        uiComponent = aiResponse.uiComponent;
      }

      // 7. Save AI message to DB
      const safeAiResponseText = aiResponseText || "Here is the information you requested.";
      const aiMessage = await conversationService.addMessage(convId, 'ai', safeAiResponseText, language, 'text');

      reply.send({
        success: true,
        data: {
          conversationId: convId,
          response: aiResponseText,
          language: language,
          messageId: aiMessage.id,
          component: uiComponent
        }
      });
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ success: false, error: error.message || 'Failed to process chat' });
    }
  },

  voice: async (request, reply) => {
    // For now, proxy voice logic to chat logic if it receives text,
    // or return a mocked response since we'll handle STT/TTS on frontend
    try {
      const { transcript, language = 'auto' } = request.body;
      if (!transcript) {
        return reply.status(400).send({ success: false, error: 'Transcript is required' });
      }

      // Just reuse chat logic with the transcript
      request.body.message = transcript;
      return module.exports.chat(request, reply);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ success: false, error: 'Failed to process voice' });
    }
  }
};
