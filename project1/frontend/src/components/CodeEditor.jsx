import AceEditor from 'react-ace';
import 'ace-builds/src-noconflict/mode-javascript';
import 'ace-builds/src-noconflict/mode-python';
import 'ace-builds/src-noconflict/mode-java';
import 'ace-builds/src-noconflict/mode-c_cpp';
import 'ace-builds/src-noconflict/theme-monokai';
import 'ace-builds/src-noconflict/ext-language_tools';

const LANG_MODES = {
  python3: 'python',
  java: 'java',
  cpp: 'c_cpp',
  c: 'c_cpp',
};

const LANG_LABELS = {
  python3: 'Python 3',
  java: 'Java',
  cpp: 'C++',
  c: 'C',
};

const DEFAULT_TEMPLATES = {
  python3: '# Write your Python 3 solution here\ndef solution():\n    pass\n',
  java: '// Write your Java solution here\npublic class Solution {\n    public static void main(String[] args) {\n        // your code\n    }\n}',
  cpp: '// Write your C++ solution here\n#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    // your code\n    return 0;\n}',
  c: '// Write your C solution here\n#include <stdio.h>\n\nint main() {\n    // your code\n    return 0;\n}',
};

export default function CodeEditor({ value, onChange, language, onLanguageChange, availableLanguages = ['python3', 'java', 'cpp', 'c'], template = '' }) {
  const initialCode = value || template || DEFAULT_TEMPLATES[language || 'python3'];

  return (
    <div className="code-editor-wrap">
      <div className="code-editor-header">
        <div className="editor-label">💻 Code Editor</div>
        <div className="lang-selector">
          {availableLanguages.map(lang => (
            <button
              key={lang}
              className={`lang-btn ${(language || 'python3') === lang ? 'active' : ''}`}
              onClick={() => onLanguageChange && onLanguageChange(lang)}
            >
              {LANG_LABELS[lang]}
            </button>
          ))}
        </div>
      </div>
      <AceEditor
        mode={LANG_MODES[language || 'python3']}
        theme="monokai"
        name="code-editor"
        value={value !== undefined ? value : initialCode}
        onChange={onChange}
        fontSize={14}
        width="100%"
        height="350px"
        showPrintMargin={false}
        showGutter={true}
        highlightActiveLine={true}
        setOptions={{ enableBasicAutocompletion: true, enableLiveAutocompletion: true, tabSize: 4, useWorker: false }}
        style={{ borderRadius: '0 0 12px 12px', fontFamily: 'JetBrains Mono, monospace' }}
      />
    </div>
  );
}
