import Editor from '@monaco-editor/react'

const CodeEditor = ({
    code,
    language,
    onChange,
    readOnly = false,
    height = '100%',
}) => {
    return (
        <div className="h-full min-h-0 overflow-hidden border border-[#263B3E] bg-[#1E1E1E]">
            <Editor
                height={height}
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
                    padding: { top: 20, bottom: 16 },
                    wordWrap: 'on',
                }}
            />
        </div>
    )
}

export default CodeEditor
