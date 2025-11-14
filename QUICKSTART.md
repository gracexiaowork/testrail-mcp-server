# Quick Start Guide

## Step 1: Generate a TestRail API Key

1. Log into your TestRail instance
2. Click on your profile picture (top right)
3. Select "My Settings"
4. Navigate to the "API Keys" tab
5. Click "Add Key" and give it a name
6. Copy the generated API key

## Step 2: Set Up the MCP Server

1. Navigate to the project directory:
```bash
cd testrail-mcp-server
```

2. Install dependencies:
```bash
npm install
```

3. Build the project:
```bash
npm run build
```

4. Create your `.env` file:
```bash
cp .env.example .env
```

5. Edit `.env` with your credentials:
```
TESTRAIL_URL=https://your-instance.testrail.io
TESTRAIL_USERNAME=your-email@example.com
TESTRAIL_API_KEY=your-api-key-from-step1
```

## Step 3: Configure Claude Code

1. Open Claude Code's MCP configuration file:
   - macOS/Linux: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - Windows: `%APPDATA%\Claude\claude_desktop_config.json`

2. Add the TestRail server configuration:
```json
{
  "mcpServers": {
    "testrail": {
      "command": "node",
      "args": ["/absolute/path/to/testrail-mcp-server/dist/index.js"],
      "env": {
        "TESTRAIL_URL": "https://your-instance.testrail.io",
        "TESTRAIL_USERNAME": "your-email@example.com",
        "TESTRAIL_API_KEY": "your-api-key"
      }
    }
  }
}
```

3. Replace `/absolute/path/to/testrail-mcp-server` with the actual full path
4. Save the file
5. Restart Claude Code

## Step 4: Test the Connection

Open Claude Code and try these commands:

### List all projects
```
List all TestRail projects
```

### Get test cases
```
Show me all test cases in project 1
```

### Create a test case
```
Create a new test case in section 5 with title "Verify login functionality"
```

## Common Issues

### "Error: Missing required environment variables"
- Make sure your `.env` file exists and has all three required variables
- Check that there are no typos in the variable names
- Ensure there are no extra spaces around the values

### "401 Unauthorized"
- Verify your TestRail username is correct (usually your email)
- Check that your API key is valid and hasn't been revoked
- Make sure you've enabled API access in your TestRail instance

### "Cannot find module"
- Run `npm run build` to compile the TypeScript
- Check that the `dist/` directory exists and contains the compiled files

### MCP Server Not Appearing in Claude Code
- Verify the path in `claude_desktop_config.json` is absolute (starts with `/` on Unix or `C:\` on Windows)
- Check that Node.js is in your PATH
- Restart Claude Code completely
- Check Claude Code logs for error messages

## What's Next?

Check out the [full README](README.md) for:
- Complete list of available tools
- Detailed API reference
- Advanced usage examples
- Development guidelines
