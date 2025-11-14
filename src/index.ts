#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { TestRailClient } from './testrail-client.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Validate required environment variables
const TESTRAIL_URL = process.env.TESTRAIL_URL;
const TESTRAIL_USERNAME = process.env.TESTRAIL_USERNAME;
const TESTRAIL_API_KEY = process.env.TESTRAIL_API_KEY;

if (!TESTRAIL_URL || !TESTRAIL_USERNAME || !TESTRAIL_API_KEY) {
  console.error('Error: Missing required environment variables');
  console.error('Required: TESTRAIL_URL, TESTRAIL_USERNAME, TESTRAIL_API_KEY');
  process.exit(1);
}

// Initialize TestRail client
const testrailClient = new TestRailClient({
  url: TESTRAIL_URL,
  username: TESTRAIL_USERNAME,
  apiKey: TESTRAIL_API_KEY,
});

// Define MCP tools
const TOOLS: Tool[] = [
  {
    name: 'testrail_get_projects',
    description: 'Get all projects from TestRail',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    name: 'testrail_get_project',
    description: 'Get a specific project by ID',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'number',
          description: 'The ID of the project',
        },
      },
      required: ['project_id'],
    },
  },
  {
    name: 'testrail_get_cases',
    description: 'Get test cases from a project (optionally filtered by suite)',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'number',
          description: 'The ID of the project',
        },
        suite_id: {
          type: 'number',
          description: 'Optional suite ID to filter cases',
        },
      },
      required: ['project_id'],
    },
  },
  {
    name: 'testrail_get_case',
    description: 'Get a specific test case by ID',
    inputSchema: {
      type: 'object',
      properties: {
        case_id: {
          type: 'number',
          description: 'The ID of the test case',
        },
      },
      required: ['case_id'],
    },
  },
  {
    name: 'testrail_add_case',
    description: 'Create a new test case in a section',
    inputSchema: {
      type: 'object',
      properties: {
        section_id: {
          type: 'number',
          description: 'The ID of the section to add the case to',
        },
        title: {
          type: 'string',
          description: 'The title of the test case',
        },
        template_id: {
          type: 'number',
          description: 'Optional template ID',
        },
        type_id: {
          type: 'number',
          description: 'Optional type ID',
        },
        priority_id: {
          type: 'number',
          description: 'Optional priority ID (1=Low, 2=Medium, 3=High, 4=Critical)',
        },
        estimate: {
          type: 'string',
          description: 'Optional estimate (e.g., "30s", "1m", "2h")',
        },
        refs: {
          type: 'string',
          description: 'Optional references (e.g., ticket IDs)',
        },
        custom_preconds: {
          type: 'string',
          description: 'Optional preconditions',
        },
        custom_steps: {
          type: 'string',
          description: 'Optional test steps',
        },
        custom_expected: {
          type: 'string',
          description: 'Optional expected result',
        },
      },
      required: ['section_id', 'title'],
    },
  },
  {
    name: 'testrail_update_case',
    description: 'Update an existing test case',
    inputSchema: {
      type: 'object',
      properties: {
        case_id: {
          type: 'number',
          description: 'The ID of the test case to update',
        },
        title: {
          type: 'string',
          description: 'Optional new title',
        },
        priority_id: {
          type: 'number',
          description: 'Optional priority ID',
        },
        estimate: {
          type: 'string',
          description: 'Optional estimate',
        },
        refs: {
          type: 'string',
          description: 'Optional references',
        },
        custom_preconds: {
          type: 'string',
          description: 'Optional preconditions',
        },
        custom_steps: {
          type: 'string',
          description: 'Optional test steps',
        },
        custom_expected: {
          type: 'string',
          description: 'Optional expected result',
        },
      },
      required: ['case_id'],
    },
  },
  {
    name: 'testrail_delete_case',
    description: 'Delete a test case',
    inputSchema: {
      type: 'object',
      properties: {
        case_id: {
          type: 'number',
          description: 'The ID of the test case to delete',
        },
      },
      required: ['case_id'],
    },
  },
  {
    name: 'testrail_get_runs',
    description: 'Get all test runs in a project',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'number',
          description: 'The ID of the project',
        },
      },
      required: ['project_id'],
    },
  },
  {
    name: 'testrail_get_run',
    description: 'Get a specific test run by ID',
    inputSchema: {
      type: 'object',
      properties: {
        run_id: {
          type: 'number',
          description: 'The ID of the test run',
        },
      },
      required: ['run_id'],
    },
  },
  {
    name: 'testrail_add_run',
    description: 'Create a new test run',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'number',
          description: 'The ID of the project',
        },
        suite_id: {
          type: 'number',
          description: 'Optional suite ID',
        },
        name: {
          type: 'string',
          description: 'The name of the test run',
        },
        description: {
          type: 'string',
          description: 'Optional description',
        },
        milestone_id: {
          type: 'number',
          description: 'Optional milestone ID',
        },
        assignedto_id: {
          type: 'number',
          description: 'Optional user ID to assign the run to',
        },
        include_all: {
          type: 'boolean',
          description: 'Whether to include all test cases (default: true)',
        },
        case_ids: {
          type: 'array',
          items: { type: 'number' },
          description: 'Optional array of case IDs to include (when include_all is false)',
        },
      },
      required: ['project_id', 'name'],
    },
  },
  {
    name: 'testrail_update_run',
    description: 'Update an existing test run',
    inputSchema: {
      type: 'object',
      properties: {
        run_id: {
          type: 'number',
          description: 'The ID of the test run to update',
        },
        name: {
          type: 'string',
          description: 'Optional new name',
        },
        description: {
          type: 'string',
          description: 'Optional new description',
        },
        milestone_id: {
          type: 'number',
          description: 'Optional milestone ID',
        },
      },
      required: ['run_id'],
    },
  },
  {
    name: 'testrail_close_run',
    description: 'Close a test run',
    inputSchema: {
      type: 'object',
      properties: {
        run_id: {
          type: 'number',
          description: 'The ID of the test run to close',
        },
      },
      required: ['run_id'],
    },
  },
  {
    name: 'testrail_delete_run',
    description: 'Delete a test run',
    inputSchema: {
      type: 'object',
      properties: {
        run_id: {
          type: 'number',
          description: 'The ID of the test run to delete',
        },
      },
      required: ['run_id'],
    },
  },
  {
    name: 'testrail_get_results',
    description: 'Get test results for a specific test',
    inputSchema: {
      type: 'object',
      properties: {
        test_id: {
          type: 'number',
          description: 'The ID of the test',
        },
        limit: {
          type: 'number',
          description: 'Optional limit on the number of results',
        },
      },
      required: ['test_id'],
    },
  },
  {
    name: 'testrail_get_results_for_case',
    description: 'Get test results for a specific test case in a run',
    inputSchema: {
      type: 'object',
      properties: {
        run_id: {
          type: 'number',
          description: 'The ID of the test run',
        },
        case_id: {
          type: 'number',
          description: 'The ID of the test case',
        },
        limit: {
          type: 'number',
          description: 'Optional limit on the number of results',
        },
      },
      required: ['run_id', 'case_id'],
    },
  },
  {
    name: 'testrail_get_results_for_run',
    description: 'Get all test results for a test run',
    inputSchema: {
      type: 'object',
      properties: {
        run_id: {
          type: 'number',
          description: 'The ID of the test run',
        },
        limit: {
          type: 'number',
          description: 'Optional limit on the number of results',
        },
      },
      required: ['run_id'],
    },
  },
  {
    name: 'testrail_add_result',
    description: 'Add a test result for a specific test',
    inputSchema: {
      type: 'object',
      properties: {
        test_id: {
          type: 'number',
          description: 'The ID of the test',
        },
        status_id: {
          type: 'number',
          description: 'Status ID (1=Passed, 2=Blocked, 3=Untested, 4=Retest, 5=Failed)',
        },
        comment: {
          type: 'string',
          description: 'Optional comment',
        },
        version: {
          type: 'string',
          description: 'Optional version tested',
        },
        elapsed: {
          type: 'string',
          description: 'Optional elapsed time (e.g., "30s", "1m", "2h")',
        },
        defects: {
          type: 'string',
          description: 'Optional defects/bugs (comma-separated)',
        },
        assignedto_id: {
          type: 'number',
          description: 'Optional user ID to assign for retest',
        },
      },
      required: ['test_id', 'status_id'],
    },
  },
  {
    name: 'testrail_add_result_for_case',
    description: 'Add a test result for a case in a specific test run',
    inputSchema: {
      type: 'object',
      properties: {
        run_id: {
          type: 'number',
          description: 'The ID of the test run',
        },
        case_id: {
          type: 'number',
          description: 'The ID of the test case',
        },
        status_id: {
          type: 'number',
          description: 'Status ID (1=Passed, 2=Blocked, 3=Untested, 4=Retest, 5=Failed)',
        },
        comment: {
          type: 'string',
          description: 'Optional comment',
        },
        version: {
          type: 'string',
          description: 'Optional version tested',
        },
        elapsed: {
          type: 'string',
          description: 'Optional elapsed time',
        },
        defects: {
          type: 'string',
          description: 'Optional defects/bugs',
        },
        assignedto_id: {
          type: 'number',
          description: 'Optional user ID to assign',
        },
      },
      required: ['run_id', 'case_id', 'status_id'],
    },
  },
  {
    name: 'testrail_add_results',
    description: 'Add multiple test results for a test run (bulk operation)',
    inputSchema: {
      type: 'object',
      properties: {
        run_id: {
          type: 'number',
          description: 'The ID of the test run',
        },
        results: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              test_id: { type: 'number' },
              status_id: { type: 'number' },
              comment: { type: 'string' },
              version: { type: 'string' },
              elapsed: { type: 'string' },
              defects: { type: 'string' },
              assignedto_id: { type: 'number' },
            },
            required: ['test_id', 'status_id'],
          },
          description: 'Array of results to add',
        },
      },
      required: ['run_id', 'results'],
    },
  },
  {
    name: 'testrail_add_results_for_cases',
    description: 'Add multiple test results for cases in a test run (bulk operation)',
    inputSchema: {
      type: 'object',
      properties: {
        run_id: {
          type: 'number',
          description: 'The ID of the test run',
        },
        results: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              case_id: { type: 'number' },
              status_id: { type: 'number' },
              comment: { type: 'string' },
              version: { type: 'string' },
              elapsed: { type: 'string' },
              defects: { type: 'string' },
              assignedto_id: { type: 'number' },
            },
            required: ['case_id', 'status_id'],
          },
          description: 'Array of results to add',
        },
      },
      required: ['run_id', 'results'],
    },
  },
  {
    name: 'testrail_get_sections',
    description: 'Get sections from a project (optionally filtered by suite)',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'number',
          description: 'The ID of the project',
        },
        suite_id: {
          type: 'number',
          description: 'Optional suite ID to filter sections',
        },
      },
      required: ['project_id'],
    },
  },
  {
    name: 'testrail_get_section',
    description: 'Get a specific section by ID',
    inputSchema: {
      type: 'object',
      properties: {
        section_id: {
          type: 'number',
          description: 'The ID of the section',
        },
      },
      required: ['section_id'],
    },
  },
  {
    name: 'testrail_add_section',
    description: 'Create a new section in a project',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'number',
          description: 'The ID of the project',
        },
        name: {
          type: 'string',
          description: 'The name of the section',
        },
        description: {
          type: 'string',
          description: 'Optional description',
        },
        suite_id: {
          type: 'number',
          description: 'Optional suite ID',
        },
        parent_id: {
          type: 'number',
          description: 'Optional parent section ID (for nested sections)',
        },
      },
      required: ['project_id', 'name'],
    },
  },
  {
    name: 'testrail_update_section',
    description: 'Update an existing section',
    inputSchema: {
      type: 'object',
      properties: {
        section_id: {
          type: 'number',
          description: 'The ID of the section to update',
        },
        name: {
          type: 'string',
          description: 'Optional new name',
        },
        description: {
          type: 'string',
          description: 'Optional new description',
        },
      },
      required: ['section_id'],
    },
  },
  {
    name: 'testrail_delete_section',
    description: 'Delete a section',
    inputSchema: {
      type: 'object',
      properties: {
        section_id: {
          type: 'number',
          description: 'The ID of the section to delete',
        },
      },
      required: ['section_id'],
    },
  },
];

// Create MCP server
const server = new Server(
  {
    name: 'testrail-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Register tool handlers
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: TOOLS };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (!args) {
    return {
      content: [{ type: 'text', text: 'Missing arguments' }],
      isError: true,
    };
  }

  try {
    switch (name) {
      // Projects
      case 'testrail_get_projects': {
        const projects = await testrailClient.getProjects();
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(projects, null, 2),
            },
          ],
        };
      }

      case 'testrail_get_project': {
        const project = await testrailClient.getProject(args.project_id as number);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(project, null, 2),
            },
          ],
        };
      }

      // Test Cases
      case 'testrail_get_cases': {
        const cases = await testrailClient.getCases(
          args.project_id as number,
          args.suite_id as number | undefined
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(cases, null, 2),
            },
          ],
        };
      }

      case 'testrail_get_case': {
        const testCase = await testrailClient.getCase(args.case_id as number);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(testCase, null, 2),
            },
          ],
        };
      }

      case 'testrail_add_case': {
        const { section_id, ...caseData } = args;
        const newCase = await testrailClient.addCase(section_id as number, caseData);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(newCase, null, 2),
            },
          ],
        };
      }

      case 'testrail_update_case': {
        const { case_id, ...caseData } = args;
        const updatedCase = await testrailClient.updateCase(case_id as number, caseData);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(updatedCase, null, 2),
            },
          ],
        };
      }

      case 'testrail_delete_case': {
        await testrailClient.deleteCase(args.case_id as number);
        return {
          content: [
            {
              type: 'text',
              text: `Test case ${args.case_id} deleted successfully`,
            },
          ],
        };
      }

      // Test Runs
      case 'testrail_get_runs': {
        const runs = await testrailClient.getRuns(args.project_id as number);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(runs, null, 2),
            },
          ],
        };
      }

      case 'testrail_get_run': {
        const run = await testrailClient.getRun(args.run_id as number);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(run, null, 2),
            },
          ],
        };
      }

      case 'testrail_add_run': {
        const { project_id, ...runData } = args;
        const newRun = await testrailClient.addRun(project_id as number, runData as any);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(newRun, null, 2),
            },
          ],
        };
      }

      case 'testrail_update_run': {
        const { run_id, ...runData } = args;
        const updatedRun = await testrailClient.updateRun(run_id as number, runData);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(updatedRun, null, 2),
            },
          ],
        };
      }

      case 'testrail_close_run': {
        const closedRun = await testrailClient.closeRun(args.run_id as number);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(closedRun, null, 2),
            },
          ],
        };
      }

      case 'testrail_delete_run': {
        await testrailClient.deleteRun(args.run_id as number);
        return {
          content: [
            {
              type: 'text',
              text: `Test run ${args.run_id} deleted successfully`,
            },
          ],
        };
      }

      // Test Results
      case 'testrail_get_results': {
        const results = await testrailClient.getResults(
          args.test_id as number,
          args.limit as number | undefined
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(results, null, 2),
            },
          ],
        };
      }

      case 'testrail_get_results_for_case': {
        const results = await testrailClient.getResultsForCase(
          args.run_id as number,
          args.case_id as number,
          args.limit as number | undefined
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(results, null, 2),
            },
          ],
        };
      }

      case 'testrail_get_results_for_run': {
        const results = await testrailClient.getResultsForRun(
          args.run_id as number,
          args.limit as number | undefined
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(results, null, 2),
            },
          ],
        };
      }

      case 'testrail_add_result': {
        const { test_id, ...resultData } = args;
        const result = await testrailClient.addResult(test_id as number, resultData as any);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'testrail_add_result_for_case': {
        const { run_id, case_id, ...resultData } = args;
        const result = await testrailClient.addResultForCase(
          run_id as number,
          case_id as number,
          resultData as any
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'testrail_add_results': {
        const { run_id, results } = args;
        const addedResults = await testrailClient.addResults(run_id as number, results as any);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(addedResults, null, 2),
            },
          ],
        };
      }

      case 'testrail_add_results_for_cases': {
        const { run_id, results } = args;
        const addedResults = await testrailClient.addResultsForCases(run_id as number, results as any);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(addedResults, null, 2),
            },
          ],
        };
      }

      // Sections
      case 'testrail_get_sections': {
        const sections = await testrailClient.getSections(
          args.project_id as number,
          args.suite_id as number | undefined
        );
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(sections, null, 2),
            },
          ],
        };
      }

      case 'testrail_get_section': {
        const section = await testrailClient.getSection(args.section_id as number);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(section, null, 2),
            },
          ],
        };
      }

      case 'testrail_add_section': {
        const { project_id, ...sectionData } = args;
        const newSection = await testrailClient.addSection(project_id as number, sectionData as any);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(newSection, null, 2),
            },
          ],
        };
      }

      case 'testrail_update_section': {
        const { section_id, ...sectionData } = args;
        const updatedSection = await testrailClient.updateSection(section_id as number, sectionData as any);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(updatedSection, null, 2),
            },
          ],
        };
      }

      case 'testrail_delete_section': {
        await testrailClient.deleteSection(args.section_id as number);
        return {
          content: [
            {
              type: 'text',
              text: `Section ${args.section_id} deleted successfully`,
            },
          ],
        };
      }

      default:
        return {
          content: [
            {
              type: 'text',
              text: `Unknown tool: ${name}`,
            },
          ],
          isError: true,
        };
    }
  } catch (error: any) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error.message}\n${error.response?.data ? JSON.stringify(error.response.data, null, 2) : ''}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('TestRail MCP Server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
