import axios, { AxiosInstance } from 'axios';

export interface TestRailConfig {
  url: string;
  username: string;
  apiKey: string;
}

export interface Project {
  id: number;
  name: string;
  announcement?: string;
  show_announcement?: boolean;
  is_completed?: boolean;
  completed_on?: number;
  suite_mode?: number;
  url?: string;
}

export interface TestCase {
  id: number;
  title: string;
  section_id: number;
  template_id?: number;
  type_id?: number;
  priority_id?: number;
  milestone_id?: number;
  refs?: string;
  created_by?: number;
  created_on?: number;
  updated_by?: number;
  updated_on?: number;
  estimate?: string;
  estimate_forecast?: string;
  suite_id?: number;
  custom_preconds?: string;
  custom_steps?: string;
  custom_expected?: string;
}

export interface TestRun {
  id: number;
  suite_id: number;
  name: string;
  description?: string;
  milestone_id?: number;
  assignedto_id?: number;
  include_all?: boolean;
  is_completed?: boolean;
  completed_on?: number;
  config?: string;
  config_ids?: number[];
  passed_count?: number;
  blocked_count?: number;
  untested_count?: number;
  retest_count?: number;
  failed_count?: number;
  custom_status1_count?: number;
  custom_status2_count?: number;
  custom_status3_count?: number;
  custom_status4_count?: number;
  custom_status5_count?: number;
  custom_status6_count?: number;
  custom_status7_count?: number;
  project_id?: number;
  plan_id?: number;
  created_on?: number;
  created_by?: number;
  url?: string;
}

export interface TestResult {
  id: number;
  test_id: number;
  status_id: number;
  created_by: number;
  created_on: number;
  assignedto_id?: number;
  comment?: string;
  version?: string;
  elapsed?: string;
  defects?: string;
  custom_step_results?: any[];
}

export interface Section {
  id: number;
  suite_id: number;
  name: string;
  description?: string;
  display_order?: number;
  parent_id?: number;
  depth?: number;
}

export class TestRailClient {
  private client: AxiosInstance;
  private baseUrl: string;

  constructor(config: TestRailConfig) {
    this.baseUrl = config.url.replace(/\/$/, '');

    this.client = axios.create({
      baseURL: `${this.baseUrl}/index.php?/api/v2`,
      auth: {
        username: config.username,
        password: config.apiKey,
      },
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // Projects
  async getProjects(): Promise<Project[]> {
    const response = await this.client.get('/get_projects');
    return response.data.projects || response.data;
  }

  async getProject(projectId: number): Promise<Project> {
    const response = await this.client.get(`/get_project/${projectId}`);
    return response.data;
  }

  // Test Cases
  async getCases(projectId: number, suiteId?: number): Promise<TestCase[]> {
    const url = suiteId
      ? `/get_cases/${projectId}&suite_id=${suiteId}`
      : `/get_cases/${projectId}`;
    const response = await this.client.get(url);
    return response.data.cases || response.data;
  }

  async getCase(caseId: number): Promise<TestCase> {
    const response = await this.client.get(`/get_case/${caseId}`);
    return response.data;
  }

  async addCase(sectionId: number, data: Partial<TestCase>): Promise<TestCase> {
    const response = await this.client.post(`/add_case/${sectionId}`, data);
    return response.data;
  }

  async updateCase(caseId: number, data: Partial<TestCase>): Promise<TestCase> {
    const response = await this.client.post(`/update_case/${caseId}`, data);
    return response.data;
  }

  async deleteCase(caseId: number): Promise<void> {
    await this.client.post(`/delete_case/${caseId}`);
  }

  // Test Runs
  async getRuns(projectId: number): Promise<TestRun[]> {
    const response = await this.client.get(`/get_runs/${projectId}`);
    return response.data.runs || response.data;
  }

  async getRun(runId: number): Promise<TestRun> {
    const response = await this.client.get(`/get_run/${runId}`);
    return response.data;
  }

  async addRun(projectId: number, data: {
    suite_id?: number;
    name: string;
    description?: string;
    milestone_id?: number;
    assignedto_id?: number;
    include_all?: boolean;
    case_ids?: number[];
  }): Promise<TestRun> {
    const response = await this.client.post(`/add_run/${projectId}`, data);
    return response.data;
  }

  async updateRun(runId: number, data: Partial<TestRun>): Promise<TestRun> {
    const response = await this.client.post(`/update_run/${runId}`, data);
    return response.data;
  }

  async closeRun(runId: number): Promise<TestRun> {
    const response = await this.client.post(`/close_run/${runId}`);
    return response.data;
  }

  async deleteRun(runId: number): Promise<void> {
    await this.client.post(`/delete_run/${runId}`);
  }

  // Test Results
  async getResults(testId: number, limit?: number): Promise<TestResult[]> {
    const url = limit
      ? `/get_results/${testId}&limit=${limit}`
      : `/get_results/${testId}`;
    const response = await this.client.get(url);
    return response.data.results || response.data;
  }

  async getResultsForCase(runId: number, caseId: number, limit?: number): Promise<TestResult[]> {
    const url = limit
      ? `/get_results_for_case/${runId}/${caseId}&limit=${limit}`
      : `/get_results_for_case/${runId}/${caseId}`;
    const response = await this.client.get(url);
    return response.data.results || response.data;
  }

  async getResultsForRun(runId: number, limit?: number): Promise<TestResult[]> {
    const url = limit
      ? `/get_results_for_run/${runId}&limit=${limit}`
      : `/get_results_for_run/${runId}`;
    const response = await this.client.get(url);
    return response.data.results || response.data;
  }

  async addResult(testId: number, data: {
    status_id: number;
    comment?: string;
    version?: string;
    elapsed?: string;
    defects?: string;
    assignedto_id?: number;
  }): Promise<TestResult> {
    const response = await this.client.post(`/add_result/${testId}`, data);
    return response.data;
  }

  async addResultForCase(runId: number, caseId: number, data: {
    status_id: number;
    comment?: string;
    version?: string;
    elapsed?: string;
    defects?: string;
    assignedto_id?: number;
  }): Promise<TestResult> {
    const response = await this.client.post(`/add_result_for_case/${runId}/${caseId}`, data);
    return response.data;
  }

  async addResults(runId: number, results: Array<{
    test_id: number;
    status_id: number;
    comment?: string;
    version?: string;
    elapsed?: string;
    defects?: string;
    assignedto_id?: number;
  }>): Promise<TestResult[]> {
    const response = await this.client.post(`/add_results/${runId}`, { results });
    return response.data;
  }

  async addResultsForCases(runId: number, results: Array<{
    case_id: number;
    status_id: number;
    comment?: string;
    version?: string;
    elapsed?: string;
    defects?: string;
    assignedto_id?: number;
  }>): Promise<TestResult[]> {
    const response = await this.client.post(`/add_results_for_cases/${runId}`, { results });
    return response.data;
  }

  // Sections
  async getSections(projectId: number, suiteId?: number): Promise<Section[]> {
    const url = suiteId
      ? `/get_sections/${projectId}&suite_id=${suiteId}`
      : `/get_sections/${projectId}`;
    const response = await this.client.get(url);
    return response.data.sections || response.data;
  }

  async getSection(sectionId: number): Promise<Section> {
    const response = await this.client.get(`/get_section/${sectionId}`);
    return response.data;
  }

  async addSection(projectId: number, data: {
    name: string;
    description?: string;
    suite_id?: number;
    parent_id?: number;
  }): Promise<Section> {
    const response = await this.client.post(`/add_section/${projectId}`, data);
    return response.data;
  }

  async updateSection(sectionId: number, data: {
    name?: string;
    description?: string;
  }): Promise<Section> {
    const response = await this.client.post(`/update_section/${sectionId}`, data);
    return response.data;
  }

  async deleteSection(sectionId: number): Promise<void> {
    await this.client.post(`/delete_section/${sectionId}`);
  }
}
