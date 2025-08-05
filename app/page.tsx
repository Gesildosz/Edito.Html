"use client"

import type React from "react"
import { useState, useRef, useEffect, useMemo, type ChangeEvent } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  SaveIcon,
  UploadIcon,
  CodeIcon,
  EyeIcon,
  LayoutGridIcon,
  FileTextIcon,
  ChevronDownIcon,
  PlusIcon,
  Trash2Icon,
  BookOpenIcon,
  GlobeIcon,
} from "lucide-react"
import Editor from "@monaco-editor/react"
import Footer from "@/components/footer"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
// import Image from "next/image" // Certifique-se de que Image está importado

type EditorTab = "html" | "css" | "js"

// Define os arquivos iniciais como uma constante para fácil redefinição
const INITIAL_FILES = new Map([
  [
    "index.html",
    `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Página Principal</title>
<style id="injected-css"></style>
</head>
<body>
<div class="container">
<h1>Bem-vindo à Página Principal!</h1>
<p>Este é o conteúdo da sua página principal. Edite-o e veja as mudanças.</p>
<a href="/about.html">Ir para a Página Sobre</a>
</div>
<script id="injected-js"></script>
</body>
</html>`,
  ],
  [
    "style.css",
    `body {
font-family: sans-serif;
margin: 20px;
background-color: #f0f0f0;
color: #333;
}
h1 {
color: #007bff;
}
p {
line-height: 1.6;
}
.container {
background-color: #fff;
padding: 20px;
border-radius: 8px;
box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
a {
color: #007bff;
text-decoration: none;
}
a:hover {
text-decoration: underline;
}
`,
  ],
  [
    "script.js",
    `document.addEventListener('DOMContentLoaded', () => {
const link = document.querySelector('a[href="/about.html"]');
if (link) {
link.addEventListener('click', (e) => {
e.preventDefault();
alert('Navegação simulada para a página Sobre!');
// Em um ambiente real, você carregaria o conteúdo de about.html aqui
// Para este editor, você precisaria carregar 'about.html' e definir como prévia ativa
});
}
console.log('Script principal carregado!');
});
`,
  ],
  [
    "about.html",
    `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Sobre Nós</title>
<style id="injected-css"></style>
</head>
<body>
<div class="container">
<h1>Sobre Nós</h1>
<p>Esta é a página "Sobre Nós". Aqui você pode falar sobre sua empresa ou projeto.</p>
<a href="/index.html">Voltar para a Página Principal</a>
</div>
<script id="injected-js"></script>
</body>
</html>`,
  ],
])

export default function HtmlEditor() {
  const { toast } = useToast()

  // Estado para armazenar todos os arquivos carregados
  const [loadedFiles, setLoadedFiles] = useState<Map<string, string>>(INITIAL_FILES)

  // Estado para o arquivo atualmente aberto no Monaco Editor
  const [activeEditorFileName, setActiveEditorFileName] = useState<string>("index.html")
  // Estado para o arquivo HTML atualmente exibido nas prévias
  const [activePreviewHtmlFileName, setActivePreviewHtmlFileName] = useState<string>("index.html")
  // Estado para a aba ativa dentro do Monaco Editor (HTML, CSS, JS)
  const [activeEditorTab, setActiveEditorTab] = useState<EditorTab>("html")

  const fileInputRef = useRef<HTMLInputElement>(null)
  const editablePreviewRef = useRef<HTMLDivElement>(null)
  // Flag para controlar se a atualização da prévia editável vem do editor de código
  const isUpdatingFromCode = useRef(false)
  const [showCodeEditor, setShowCodeEditor] = useState(true)
  const [selectedElementCode, setSelectedElementCode] = useState<string>("")
  const [livePreviewSrc, setLivePreviewSrc] = useState<string | undefined>(undefined)

  // Referências para o Monaco Editor e suas decorações
  const editorRef = useRef<any>(null)
  const monacoRef = useRef<any>(null)
  const [decorations, setDecorations] = useState<string[]>([])

  // Constrói o HTML completo para as prévias (combinando HTML, CSS e JS ativos)
  const fullHtmlContent = useMemo(() => {
    const currentHtml = loadedFiles.get(activePreviewHtmlFileName) || ""
    const currentCss = loadedFiles.get("style.css") || "" // Exemplo: injeta style.css globalmente
    const currentJs = loadedFiles.get("script.js") || "" // Exemplo: injeta script.js globalmente

    let tempHtml = currentHtml

    // Basic responsive CSS to inject
    const responsiveCss = `
  * { box-sizing: border-box; }
  img, video { max-width: 100%; height: auto; display: block; }
  iframe { max-width: 100%; }
`

    // Inject viewport meta tag if not present
    if (!tempHtml.includes('<meta name="viewport"')) {
      const headEndIndex = tempHtml.indexOf("</head>")
      if (headEndIndex !== -1) {
        tempHtml =
          tempHtml.substring(0, headEndIndex) +
          `<meta name="viewport" content="width=device-width, initial-scale=1.0">` +
          tempHtml.substring(headEndIndex)
      }
    }

    // Inject CSS
    let injectedCssContent = currentCss
    // Add responsive CSS to the injected CSS
    injectedCssContent += responsiveCss

    if (tempHtml.includes('<style id="injected-css"></style>')) {
      tempHtml = tempHtml.replace(
        '<style id="injected-css"></style>',
        `<style id="injected-css">${injectedCssContent}</style>`,
      )
    } else if (tempHtml.includes("</head>")) {
      tempHtml = tempHtml.replace("</head>", `<style id="injected-css">${injectedCssContent}</style></head>`)
    }

    // Inject JS (existing logic)
    if (tempHtml.includes('<script id="injected-js"></script>')) {
      tempHtml = tempHtml.replace(
        '<script id="injected-js"></script>',
        `<script id="injected-js">${currentJs}</script>`,
      )
    } else if (tempHtml.includes("</body>")) {
      tempHtml = tempHtml.replace("</body>", `<script id="injected-js">${currentJs}</script></body>`)
    }
    return tempHtml
  }, [loadedFiles, activePreviewHtmlFileName])

  // Sincroniza o fullHtmlContent com o div editável
  useEffect(() => {
    if (editablePreviewRef.current && !isUpdatingFromCode.current) {
      editablePreviewRef.current.innerHTML = fullHtmlContent
    }
    // Sempre resetar a flag após a execução do efeito
    isUpdatingFromCode.current = false
  }, [fullHtmlContent])

  // Efeito para criar e limpar o Blob URL para a prévia em tempo real
  useEffect(() => {
    const blob = new Blob([fullHtmlContent], { type: "text/html" })
    const url = URL.createObjectURL(blob)
    setLivePreviewSrc(url)

    return () => {
      URL.revokeObjectURL(url)
    }
  }, [fullHtmlContent])

  // Sincroniza o editor com o arquivo HTML da prévia ativa
  useEffect(() => {
    if (activePreviewHtmlFileName && activeEditorFileName !== activePreviewHtmlFileName) {
      setActiveEditorFileName(activePreviewHtmlFileName)
      setActiveEditorTab("html")
    }
  }, [activePreviewHtmlFileName, activeEditorFileName])

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    if (files.length === 0) return

    const fileReadPromises = files.map((file) => {
      return new Promise<[string, string]>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = (e) => {
          const content = e.target?.result
          if (typeof content === "string") {
            resolve([file.name, content])
          } else {
            reject(new Error(`Failed to read file ${file.name}`))
          }
        }
        reader.onerror = reject
        reader.readAsText(file)
      })
    })

    try {
      const newFileEntries = await Promise.all(fileReadPromises)
      const newLoadedFiles = new Map(loadedFiles) // Start with existing files
      let firstHtmlFile: string | null = null

      newFileEntries.forEach(([fileName, content]) => {
        newLoadedFiles.set(fileName, content)
        if (fileName.endsWith(".html") && !firstHtmlFile) {
          firstHtmlFile = fileName
        }
      })

      setLoadedFiles(newLoadedFiles)

      // Determine which file to set as active after loading
      if (firstHtmlFile) {
        setActiveEditorFileName(firstHtmlFile)
        setActivePreviewHtmlFileName(firstHtmlFile)
        setActiveEditorTab("html")
      } else {
        // If no new HTML file was loaded, try to keep an existing HTML file as preview
        const currentHtmlPreview =
          newLoadedFiles.has(activePreviewHtmlFileName) && activePreviewHtmlFileName.endsWith(".html")
            ? activePreviewHtmlFileName
            : newLoadedFiles.get("index.html")
              ? "index.html"
              : Array.from(newLoadedFiles.keys()).find((name) => name.endsWith(".html"))

        if (currentHtmlPreview) {
          setActivePreviewHtmlFileName(currentHtmlPreview)
        }

        // Set active editor file based on newly loaded files or existing ones
        const firstNewCss = newFileEntries.find(([name]) => name.endsWith(".css"))
        const firstNewJs = newFileEntries.find(([name]) => name.endsWith(".js"))

        if (firstNewCss) {
          setActiveEditorFileName(firstNewCss[0])
          setActiveEditorTab("css")
        } else if (firstNewJs) {
          setActiveEditorFileName(firstNewJs[0])
          setActiveEditorTab("js")
        } else if (currentHtmlPreview) {
          // If no new CSS/JS, but there's an HTML preview, set it as editor too
          setActiveEditorFileName(currentHtmlPreview)
          setActiveEditorTab("html")
        } else {
          // Fallback if no suitable file is found
          setActiveEditorFileName(Array.from(newLoadedFiles.keys())[0] || "")
          setActiveEditorTab("plaintext")
        }
      }
      setShowCodeEditor(false) // Oculta o editor de código ao carregar um arquivo
      setSelectedElementCode("")

      toast({
        title: "Arquivos Carregados",
        description: `Foram carregados ${files.length} arquivo(s) com sucesso.`,
      })
    } catch (error) {
      console.error("Erro ao carregar arquivos:", error)
      toast({
        title: "Erro ao Carregar Arquivos",
        description: "Ocorreu um erro ao carregar os arquivos. Verifique o console.",
        variant: "destructive",
      })
    }
  }

  const handleSaveHtml = () => {
    const blob = new Blob([fullHtmlContent], { type: "text/html" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = activePreviewHtmlFileName || "edited-document.html"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast({
      title: "HTML Salvo",
      description: `O arquivo '${activePreviewHtmlFileName}' foi salvo com sucesso.`,
    })
  }

  const handleEditorChange = (value: string | undefined) => {
    if (value === undefined || !activeEditorFileName) return
    isUpdatingFromCode.current = true // Define a flag quando a mudança vem do editor de código
    setLoadedFiles((prev) => new Map(prev).set(activeEditorFileName, value))
  }

  // Lida com as mudanças no div contentEditable
  const handleEditablePreviewInput = (event: React.FormEvent<HTMLDivElement>) => {
    // Não define isUpdatingFromCode aqui, pois esta é uma mudança do usuário
    const currentEditableDiv = editablePreviewRef.current
    if (currentEditableDiv && activePreviewHtmlFileName) {
      setLoadedFiles((prev) => new Map(prev).set(activePreviewHtmlFileName, currentEditableDiv.innerHTML))
    }
  }

  // Manipulador para clique no preview editável
  const handleEditablePreviewClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const clickedElement = event.target as HTMLElement
    const elementOuterHTML = clickedElement.outerHTML
    setSelectedElementCode(elementOuterHTML)

    // Tenta encontrar e revelar no Monaco Editor
    if (editorRef.current && monacoRef.current && activePreviewHtmlFileName) {
      const htmlContentString = loadedFiles.get(activePreviewHtmlFileName) || ""
      const startIndex = htmlContentString.indexOf(elementOuterHTML)

      if (startIndex !== -1) {
        const linesBefore = htmlContentString.substring(0, startIndex).split("\n")
        const startLine = linesBefore.length
        const startCol = linesBefore[linesBefore.length - 1].length + 1

        const endIndex = startIndex + elementOuterHTML.length
        const linesAfter = htmlContentString.substring(0, endIndex).split("\n")
        const endLine = linesAfter.length
        const endCol = linesAfter[linesAfter.length - 1].length + 1

        editorRef.current.revealRangeInCenter({
          startLineNumber: startLine,
          startColumn: startCol,
          endLineNumber: endLine,
          endColumn: endCol,
        })

        const newDecorations = editorRef.current.deltaDecorations(decorations, [
          {
            range: new monacoRef.current.Range(startLine, startCol, endLine, endCol),
            options: {
              overviewRuler: true,
              className: "my-highlight-class",
              overviewRulerColor: "#FFA500",
              overviewRulerLane: monacoRef.current.editor.OverviewRulerLane.Full,
            },
          },
        ])
        setDecorations(newDecorations)
        editorRef.current.focus()
      } else {
        setDecorations(editorRef.current.deltaDecorations(decorations, []))
      }
    }
  }

  const getEditorValue = () => {
    return loadedFiles.get(activeEditorFileName || "") || ""
  }

  const getEditorLanguage = () => {
    if (!activeEditorFileName) return "plaintext"
    if (activeEditorFileName.endsWith(".html")) return "html"
    if (activeEditorFileName.endsWith(".css")) return "css"
    if (activeEditorFileName.endsWith(".js")) return "javascript"
    return "plaintext"
  }

  const handleInsertElement = (type: "icon" | "image" | "video" | "slider") => {
    if (!editorRef.current || !monacoRef.current || !activeEditorFileName?.endsWith(".html")) {
      toast({
        title: "Erro de Inserção",
        description: "Por favor, selecione um arquivo HTML no editor para inserir elementos.",
        variant: "destructive",
      })
      return
    }

    let snippet = ""
    let cursorOffset = 0 // Offset para posicionar o cursor após a inserção
    switch (type) {
      case "icon":
        // Exemplo de ícone Lucide React (Estrela)
        snippet = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" class="lucide lucide-star"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
        cursorOffset = snippet.length // Posiciona no final do SVG
        break
      case "image":
        // Imagem placeholder. O usuário pode substituir o src.
        snippet = `<img src="/placeholder-image.png" alt="Descrição da Imagem" class="w-full h-auto max-w-xs" />`
        cursorOffset = snippet.indexOf('src="') + 'src="'.length // Posiciona dentro do src
        break
      case "video":
        // Vídeo de exemplo. O usuário pode substituir o src.
        snippet = `<video controls src="https://www.w3schools.com/html/mov_bbb.mp4" class="w-full h-auto max-w-md"><source src="https://www.w3schools.com/html/mov_bbb.mp4" type="video/mp4">Seu navegador não suporta a tag de vídeo.</video>`
        cursorOffset = snippet.indexOf('src="') + 'src="'.length // Posiciona dentro do src
        break
      case "slider":
        // Estrutura básica de um slider (não funcional sem JS/CSS adicionais)
        snippet = `
<div class="slider-container" style="width: 100%; overflow: hidden; border: 1px solid #ccc; margin: 20px 0;">
<div class="slider-track" style="display: flex; transition: transform 0.5s ease-in-out;">
<div class="slider-item" style="min-width: 100%; text-align: center; padding: 40px; background-color: #f0f0f0;">
  <h2>Slide 1</h2>
  <p>Conteúdo do primeiro slide.</p>
</div>
<div class="slider-item" style="min-width: 100%; text-align: center; padding: 40px; background-color: #e0e0e0;">
  <h2>Slide 2</h2>
  <p>Conteúdo do segundo slide.</p>
</div>
<div class="slider-item" style="min-width: 100%; text-align: center; padding: 40px; background-color: #d0d0d0;">
  <h2>Slide 3</h2>
  <p>Conteúdo do terceiro slide.</p>
</div>
</div>
<div class="slider-controls" style="text-align: center; margin-top: 10px;">
<button style="padding: 8px 15px; margin: 0 5px; cursor: pointer;" onclick="alert('Prev Slide')">Anterior</button>
<button style="padding: 8px 15px; margin: 0 5px; cursor: pointer;" onclick="alert('Next Slide')">Próximo</button>
</div>
</div>`
        cursorOffset = snippet.indexOf("<h2>Slide 1</h2>") + "<h2>Slide 1</h2>".length // Posiciona no primeiro slide
        break
      default:
        return
    }

    const editor = editorRef.current
    const selection = editor.getSelection()
    const id = { major: 1, minor: 1 }
    const text = snippet
    const op = { identifier: id, range: selection, text: text, forceMoveMarkers: true }
    editor.executeEdits("my-source", [op])

    // Atualiza o estado do arquivo para refletir a inserção
    const updatedValue = editor.getValue()
    handleEditorChange(updatedValue)

    // Posiciona o cursor no local desejado após a inserção
    const newPosition = editor
      .getModel()
      .getPositionAt(editor.getModel().getOffsetAt(selection.getStartPosition()) + cursorOffset)
    editor.setPosition(newPosition)
    editor.focus()

    toast({
      title: "Elemento Inserido",
      description: `Um elemento do tipo '${type}' foi inserido no HTML.`,
    })
  }

  const handleClearAll = () => {
    setLoadedFiles(INITIAL_FILES) // Redefine para os arquivos iniciais
    setActiveEditorFileName("index.html")
    setActivePreviewHtmlFileName("index.html")
    setActiveEditorTab("html")
    setSelectedElementCode("")
    toast({
      title: "Dados Limpos",
      description: "Todos os dados foram limpos e redefinidos para o estado inicial.",
    })
  }

  const handleTranslateToPortuguese = () => {
    // Aqui você implementaria a lógica real de tradução da página.
    // Para este exemplo, vamos apenas exibir um toast.
    toast({
      title: "Tradução Solicitada",
      description: "A página foi 'traduzida' para Português (Brasil).",
    })
    console.log("Solicitação de tradução para Português (Brasil) recebida.")
  }

  return (
    <div className="flex flex-col h-screen bg-gray-100 dark:bg-gray-900 p-4 md:p-6">
      <header className="flex flex-col mb-6 gap-4">
        {" "}
        {/* Alterado para sempre flex-col */}
        <div className="flex items-center gap-2 w-full justify-center sm:justify-start">
          {" "}
          {/* Título no topo, centralizado em telas pequenas, à esquerda em maiores */}
          {/* <Image
          src="/gsystem-logo-full.png" // Caminho para o novo arquivo SVG
          alt="Gsystem Logo"
          width={40} // Largura do SVG ajustada para ser visível e proporcional
          height={40} // Altura do SVG ajustada para ser visível e proporcional
          className="h-auto w-auto" // Garante que a imagem seja responsiva
          priority // Carrega a imagem com alta prioridade
        /> */}
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Editor de Arquivos Web</h1>
        </div>
        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 w-full">
          {" "}
          {/* Botões abaixo, centralizados em telas pequenas, à direita em maiores */}
          <Input
            type="file"
            accept=".html,.css,.js"
            onChange={handleFileChange}
            ref={fileInputRef}
            className="hidden"
            id="file-upload"
            multiple // Permite selecionar múltiplos arquivos
          />
          <Label htmlFor="file-upload" className="cursor-pointer">
            <Button asChild>
              <span>
                <UploadIcon className="mr-2 h-4 w-4" /> Carregar Arquivos
              </span>
            </Button>
          </Label>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <FileTextIcon className="mr-2 h-4 w-4" />
                {activeEditorFileName || "Nenhum Arquivo"} <ChevronDownIcon className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              <DropdownMenuLabel>Arquivos Carregados</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {Array.from(loadedFiles.keys()).map((fileName) => (
                <DropdownMenuItem key={fileName} onClick={() => setActiveEditorFileName(fileName)}>
                  {fileName}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <EyeIcon className="mr-2 h-4 w-4" />
                Prévia: {activePreviewHtmlFileName || "Nenhum HTML"} <ChevronDownIcon className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              <DropdownMenuLabel>Prévia HTML</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {Array.from(loadedFiles.keys())
                .filter((fileName) => fileName.endsWith(".html"))
                .map((fileName) => (
                  <DropdownMenuItem key={fileName} onClick={() => setActivePreviewHtmlFileName(fileName)}>
                    {fileName}
                  </DropdownMenuItem>
                ))}
              {Array.from(loadedFiles.keys()).filter((fileName) => fileName.endsWith(".html")).length === 0 && (
                <DropdownMenuItem disabled>Nenhum arquivo HTML carregado</DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          {/* Novo Dropdown para Inserir Elementos */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" disabled={!activeEditorFileName?.endsWith(".html")}>
                <PlusIcon className="mr-2 h-4 w-4" /> Inserir Elemento <ChevronDownIcon className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              <DropdownMenuLabel>Inserir no HTML</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleInsertElement("icon")}>Ícone (Estrela)</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleInsertElement("image")}>Imagem</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleInsertElement("video")}>Vídeo</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleInsertElement("slider")}>Slider (Estrutura)</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button onClick={handleSaveHtml}>
            <SaveIcon className="mr-2 h-4 w-4" /> Salvar HTML Ativo
          </Button>
          {/* Botão de Limpar Tudo com AlertDialog */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">
                <Trash2Icon className="mr-2 h-4 w-4" /> Limpar Tudo
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                <AlertDialogDescription>
                  Esta ação irá limpar todos os arquivos carregados e redefinir o editor para o estado inicial. Esta
                  ação não pode ser desfeita.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={handleClearAll}>Confirmar Limpeza</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button onClick={() => setShowCodeEditor(!showCodeEditor)}>
            {showCodeEditor ? (
              <>
                <CodeIcon className="mr-2 h-4 w-4" /> Ocultar Código
              </>
            ) : (
              <>
                <CodeIcon className="mr-2 h-4 w-4" /> Mostrar Código
              </>
            )}
          </Button>
          {/* Botão para o Manual */}
          <Link href="/manual" passHref>
            <Button asChild>
              <span>
                <BookOpenIcon className="mr-2 h-4 w-4" /> Manual
              </span>
            </Button>
          </Link>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Editor Section - Conditionally rendered */}
        {showCodeEditor && (
          <Card className="flex flex-col">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center">
                <LayoutGridIcon className="mr-2 h-5 w-5" /> Código: {activeEditorFileName}
              </CardTitle>
              <div className="flex space-x-1 mt-2">
                <Button
                  variant={activeEditorFileName?.endsWith(".html") ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => {
                    const htmlFile = Array.from(loadedFiles.keys()).find((f) => f.endsWith(".html"))
                    if (htmlFile) setActiveEditorFileName(htmlFile)
                  }}
                  disabled={!Array.from(loadedFiles.keys()).some((f) => f.endsWith(".html"))}
                >
                  HTML
                </Button>
                <Button
                  variant={activeEditorFileName?.endsWith(".css") ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => {
                    const cssFile = Array.from(loadedFiles.keys()).find((f) => f.endsWith(".css"))
                    if (cssFile) setActiveEditorFileName(cssFile)
                  }}
                  disabled={!Array.from(loadedFiles.keys()).some((f) => f.endsWith(".css"))}
                >
                  CSS
                </Button>
                <Button
                  variant={activeEditorFileName?.endsWith(".js") ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => {
                    const jsFile = Array.from(loadedFiles.keys()).find((f) => f.endsWith(".js"))
                    if (jsFile) setActiveEditorFileName(jsFile)
                  }}
                  disabled={!Array.from(loadedFiles.keys()).some((f) => f.endsWith(".js"))}
                >
                  JS
                </Button>
              </div>
            </CardHeader>
            <CardContent className="flex-1 p-0">
              <Editor
                height="100%"
                language={getEditorLanguage()}
                value={getEditorValue()}
                onChange={handleEditorChange}
                theme="vs-dark"
                onMount={(editor, monaco) => {
                  editorRef.current = editor
                  monacoRef.current = monaco
                }}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  scrollBeyondLastLine: false,
                  wordWrap: "on",
                }}
              />
            </CardContent>
          </Card>
        )}

        {/* Editable Preview Section */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center">
              <EyeIcon className="mr-2 h-5 w-5" /> Prévia Editável: {activePreviewHtmlFileName}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 p-0 overflow-auto rounded-b-lg bg-yellow-300 dark:bg-yellow-700">
            <div
              ref={editablePreviewRef}
              contentEditable="true"
              onInput={handleEditablePreviewInput}
              onClick={handleEditablePreviewClick}
              className="w-full h-full p-4 outline-none focus:ring-0"
            />
          </CardContent>
        </Card>

        {/* Live Preview Section */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center">
              <EyeIcon className="mr-2 h-5 w-5" /> Prévia em Tempo Real: {activePreviewHtmlFileName}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 p-0 overflow-hidden rounded-b-lg">
            <iframe
              key={livePreviewSrc}
              src={livePreviewSrc}
              title="Prévia HTML ao Vivo" // Traduzido
              className="w-full h-full border-none bg-white dark:bg-gray-800"
            />
          </CardContent>
        </Card>
      </div>

      {/* Section for Selected Element Code */}
      {selectedElementCode && (
        <Card className="w-full mt-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <CodeIcon className="mr-2 h-5 w-5" /> Código do Elemento Selecionado
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 bg-gray-50 dark:bg-gray-800 rounded-b-lg overflow-auto">
            <pre className="whitespace-pre-wrap break-words text-sm font-mono">{selectedElementCode}</pre>
          </CardContent>
        </Card>
      )}

      <Footer />
      <Toaster />

      {/* Botão flutuante para tradução */}
      <div className="fixed bottom-4 right-4 z-50">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="default"
              size="icon"
              className="rounded-full w-12 h-12 shadow-lg bg-blue-600 hover:bg-blue-700"
              aria-label="Traduzir página"
            >
              <GlobeIcon className="h-6 w-6 text-white" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Traduzir Página</AlertDialogTitle>
              <AlertDialogDescription>
                Deseja traduzir o conteúdo da página para Português (Brasil)?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleTranslateToPortuguese}>Traduzir</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}
