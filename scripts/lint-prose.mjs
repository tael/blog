// korean-clarity CLI 로 글을 검사한다. 지적만 출력하고, 지적이 있어도 종료 코드는 0 이다.
// 사용법: npm run lint:prose [-- <파일>...]   파일을 생략하면 모든 글을 검사한다.
import { spawnSync } from 'node:child_process';
import { existsSync, globSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const toolDir = path.resolve(process.env.KOREAN_CLARITY_DIR ?? path.join(root, '../korean-clarity'));
const cli = path.join(toolDir, 'packages/analyzer/dist/cli.js');

// 줄바꿈만 남겨 원본 줄 번호를 유지한다.
const blank = (s) => s.replace(/[^\n]/g, '');

function markdownProse(src) {
  return src
    .replace(/^---\n[\s\S]*?\n---(?=\n|$)/, (fm) =>
      fm
        .split('\n')
        .map((line) => line.match(/^(?:title|description):\s*(.*)$/)?.[1] ?? '')
        .join('\n'),
    )
    .replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, blank);
}

function htmlProse(src) {
  return src
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/<(style|script|pre)\b[\s\S]*?<\/\1>/gi, blank)
    .replace(/<[^>]*>/g, blank);
}

function lint(file) {
  const src = readFileSync(file, 'utf8');
  const prose = file.endsWith('.html') ? htmlProse(src) : markdownProse(src);
  const run = spawnSync(process.execPath, [cli, '--json'], { input: prose, encoding: 'utf8' });
  if (run.status !== 0) throw new Error(`${file}: korean-clarity 실행 실패\n${run.stderr}`);
  const { scores, violations } = JSON.parse(run.stdout);
  return {
    scores,
    violations: violations.map((v) => {
      // 일부 규칙은 span 이 앞 줄바꿈부터 시작하므로 지적한 글자의 위치로 줄을 센다.
      const start = Math.max(v.span.start, prose.indexOf(v.quote.trim(), v.span.start));
      return { ...v, line: prose.slice(0, start).split('\n').length };
    }),
  };
}

if (!existsSync(cli)) {
  console.error(
    `korean-clarity CLI 가 없습니다: ${cli}\n` +
      '저장소를 옆 폴더에 clone 한 뒤 빌드하거나 KOREAN_CLARITY_DIR 로 경로를 지정하십시오.\n' +
      '  pnpm install && pnpm -F @korean-clarity/analyzer build',
  );
  process.exit(1);
}

const args = process.argv.slice(2);
const files = args.length
  ? args.map((f) => path.resolve(f))
  : globSync(['src/content/posts/*.md', 'public/posts/*/index.html'], { cwd: root })
      .sort()
      .map((f) => path.join(root, f));

// GitHub Actions 주석 문법에 맞춘 이스케이프
const escapeData = (s) => s.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');

for (const file of files) {
  const name = path.relative(root, file);
  const { scores, violations } = lint(file);
  console.log(`${name}  AI냄새 ${scores.ai} / 명료성 ${scores.clarity}`);
  for (const v of violations) {
    const text = `"${v.quote}": ${v.message}${v.suggestion ? ` → ${v.suggestion}` : ''}`;
    console.log(`  ${name}:${v.line} [${v.ruleId}] ${text}`);
    if (process.env.GITHUB_ACTIONS) {
      console.log(`::warning file=${name},line=${v.line},title=${v.ruleId}::${escapeData(text)}`);
    }
  }
}
