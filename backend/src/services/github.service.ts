import axios from 'axios';

export interface GitHubFile {
  name: string;
  path: string;
  sha: string;
  size: number;
  url: string;
  html_url: string;
  git_url: string;
  download_url: string;
  type: 'file' | 'dir';
}

export const fetchRepoContents = async (owner: string, repo: string, path: string = ''): Promise<GitHubFile[]> => {
  try {
    const response = await axios.get<GitHubFile[]>(`https://api.github.com/repos/${owner}/${repo}/contents/${path}`, {
      headers: {
        Accept: 'application/vnd.github.v3+json',
        // Optional: 'Authorization': `token ${process.env.GITHUB_TOKEN}`
      }
    });
    return response.data;
  } catch (error: any) {
    console.error(`Error fetching GitHub contents for ${owner}/${repo}:`, error.message);
    throw error;
  }
};

export const fetchFileContent = async (downloadUrl: string): Promise<string> => {
  try {
    const response = await axios.get(downloadUrl);
    return typeof response.data === 'string' ? response.data : JSON.stringify(response.data, null, 2);
  } catch (error: any) {
    console.error(`Error fetching file content from ${downloadUrl}:`, error.message);
    throw error;
  }
};

export const parseGitHubUrl = (url: string) => {
  const regex = /github\.com\/([^\/]+)\/([^\/]+)/;
  const match = url.match(regex);
  if (match) {
    return { owner: match[1], repo: match[2].replace('.git', '') };
  }
  return null;
};
