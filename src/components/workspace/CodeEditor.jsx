import Editor from '@monaco-editor/react'

const CodeEditor = ({
  code,
  language,
  onChange,
  readOnly = false,
}) => {
  return (
    <div className="overflow-hidden rounded-xl border border-[#D7E1DC]">
      <Editor
        height="500px"
        language={language}
        value={code}
        onChange={(value) => onChange?.(value ?? '')}
        theme="vs-dark"
        options={{
          readOnly,
          minimap: { enabled: false },
          fontSize: 14,
          fontFamily: 'Consolas, monospace',
          lineNumbers: 'on',
          automaticLayout: true,
          scrollBeyondLastLine: false,
          tabSize: 2,
          padding: { top: 16 },
          wordWrap: 'on',
        }}
      />
    </div>
  )
}

export default CodeEditor
