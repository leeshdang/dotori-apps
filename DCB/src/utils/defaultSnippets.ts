/**
 * Copyright 2026 Dotori Tools
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { SnippetTemplate } from '../types';

export const DEFAULT_SNIPPETS: SnippetTemplate[] = [
  {
    id: 'snip-react-component',
    title: 'React Functional Component',
    description: 'Clean React 19 / TypeScript component template with typed props',
    category: 'react',
    language: 'typescript',
    tags: ['react', 'component', 'props', 'typescript'],
    isBuiltin: true,
    code: `import React from 'react';

interface ComponentProps {
  title: string;
  count?: number;
  onAction?: () => void;
}

export const MyComponent: React.FC<ComponentProps> = ({ title, count = 0, onAction }) => {
  return (
    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="text-sm text-gray-400">Count: {count}</p>
      {onAction && (
        <button onClick={onAction} className="mt-2 px-3 py-1 rounded bg-indigo-600 text-white">
          Click Me
        </button>
      )}
    </div>
  );
};
`
  },
  {
    id: 'snip-fetch-api',
    title: 'Robust Fetch with Timeout & Error Handling',
    description: 'Async fetch wrapper with AbortSignal timeout and type-safe JSON return',
    category: 'api',
    language: 'typescript',
    tags: ['fetch', 'api', 'http', 'async'],
    isBuiltin: true,
    code: `async function fetchWithTimeout<T>(url: string, options: RequestInit = {}, timeoutMs = 8000): Promise<T> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    });

    if (!response.ok) {
      throw new Error(\`HTTP error! status: \${response.status}\`);
    }

    return await response.json();
  } finally {
    clearTimeout(id);
  }
}
`
  },
  {
    id: 'snip-git-essentials',
    title: 'Git Powerful Commands',
    description: 'Essential git commands: soft reset, force pull, delete merged branches',
    category: 'git',
    language: 'bash',
    tags: ['git', 'cli', 'workflow'],
    isBuiltin: true,
    code: `# Undo last commit but keep changes staged:
git reset --soft HEAD~1

# Discard all local uncommitted changes:
git reset --hard HEAD && git clean -fd

# Force pull overwrite local branch:
git fetch origin && git reset --hard origin/main

# Delete all local branches that have been merged:
git branch --merged | grep -v "\*" | xargs -n 1 git branch -d
`
  },
  {
    id: 'snip-docker-compose',
    title: 'Docker Compose Starter',
    description: 'PostgreSQL + Redis + App container docker-compose.yml',
    category: 'docker',
    language: 'yaml',
    tags: ['docker', 'compose', 'postgres', 'redis'],
    isBuiltin: true,
    code: `version: '3.8'

services:
  db:
    image: postgres:16-alpine
    container_name: dev_postgres
    restart: always
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
      POSTGRES_DB: app_db
    ports:
      - '5432:5432'
    volumes:
      - pgdata:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    container_name: dev_redis
    ports:
      - '6379:6379'

volumes:
  pgdata:
`
  },
  {
    id: 'snip-sql-upsert',
    title: 'SQL Upsert (PostgreSQL / SQLite)',
    description: 'INSERT ... ON CONFLICT DO UPDATE pattern',
    category: 'sql',
    language: 'sql',
    tags: ['sql', 'postgres', 'upsert'],
    isBuiltin: true,
    code: `INSERT INTO users (id, email, name, updated_at)
VALUES ('user_123', 'dev@example.com', 'Alex Dev', NOW())
ON CONFLICT (id) 
DO UPDATE SET
  email = EXCLUDED.email,
  name = EXCLUDED.name,
  updated_at = NOW();
`
  },
  {
    id: 'snip-regex-collection',
    title: 'Essential Regex Patterns',
    description: 'Email, Phone, URL, Strong Password, and ISO Date regular expressions',
    category: 'regex',
    language: 'javascript',
    tags: ['regex', 'validation'],
    isBuiltin: true,
    code: `// Email address
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$/;

// Strong password (min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special)
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$/;

// URL with protocol
const urlRegex = /^https?:\\/\\/(www\\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\\.[a-zA-Z0-9()]{1,6}\\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)$/;

// ISO 8601 Date (YYYY-MM-DD)
const isoDateRegex = /^\\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])$/;
`
  }
];
