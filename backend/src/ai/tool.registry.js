const tools = [
  {
    functionDeclarations: [
      {
        name: 'getDatabaseInfo',
        description: 'Get general information about the reports database, such as the total number of tables.',
        parameters: {
          type: 'OBJECT',
          properties: {},
        }
      },
      {
        name: 'getTableInfo',
        description: 'Get schema information for a specific table in the reports database, including columns and data types.',
        parameters: {
          type: 'OBJECT',
          properties: {
            tableName: { type: 'STRING', description: 'The exact name of the table to inspect.' }
          },
          required: ['tableName']
        }
      },
      {
        name: 'countRecords',
        description: 'Count the total number of records in a specific table in the reports database.',
        parameters: {
          type: 'OBJECT',
          properties: {
            tableName: { type: 'STRING', description: 'The exact name of the table.' }
          },
          required: ['tableName']
        }
      },
      {
        name: 'searchRecords',
        description: 'Search or retrieve records from a specific table.',
        parameters: {
          type: 'OBJECT',
          properties: {
            tableName: { type: 'STRING', description: 'The exact name of the table.' },
            limit: { type: 'INTEGER', description: 'Maximum number of records to return (max 50).' }
          },
          required: ['tableName']
        }
      },
      {
        name: 'createRequest',
        description: 'Create a new request record in the database. DO NOT execute this immediately; ask for user confirmation first.',
        parameters: {
          type: 'OBJECT',
          properties: {
            type: { type: 'STRING', description: 'The type of request (e.g. Audit, Payment).' },
            description: { type: 'STRING', description: 'Detailed description of the request.' }
          },
          required: ['type', 'description']
        }
      }
    ]
  }
];

module.exports = { tools };
