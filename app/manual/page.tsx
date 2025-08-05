import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

export default function ManualPage() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-100 dark:bg-gray-900 p-4 md:p-6">
      <header className="flex items-center justify-between mb-6">
        <Link
          href="/"
          className="flex items-center text-gray-900 dark:text-gray-100 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
        >
          <ArrowLeftIcon className="mr-2 h-5 w-5" />
          <h1 className="text-2xl font-bold">Voltar ao Editor</h1>
        </Link>
      </header>

      <main className="flex-1 container mx-auto max-w-4xl">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-center">Manual de Uso do Editor de Arquivos Web</CardTitle>
          </CardHeader>
          <CardContent className="text-lg text-gray-700 dark:text-gray-300">
            <p className="mb-4">
              Bem-vindo ao Editor de Arquivos Web! Esta ferramenta foi projetada para permitir que você edite e
              visualize arquivos HTML, CSS e JavaScript diretamente no seu navegador. Com ela, você pode experimentar
              rapidamente suas ideias de design e código.
            </p>
            <p>Este manual detalha cada seção e funcionalidade para que você possa aproveitar ao máximo o editor.</p>
          </CardContent>
        </Card>

        <Accordion type="multiple" className="w-full">
          <AccordionItem value="section-main" key="section-main">
            {" "}
            {/* Adicionado key */}
            <AccordionTrigger className="text-xl font-semibold">1. Seções Principais do Editor</AccordionTrigger>
            <AccordionContent>
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>1.1. Editor de Código</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-2">
                    Esta é a área onde você escreve e edita seu código. Ele utiliza o Monaco Editor (o mesmo editor do
                    VS Code), oferecendo recursos como destaque de sintaxe e tema escuro para uma experiência de
                    codificação profissional.
                  </p>
                  <ul className="list-disc list-inside ml-4">
                    <li>
                      Edição de Múltiplos Arquivos: Você pode carregar e alternar entre arquivos HTML, CSS e JavaScript.
                    </li>
                    <li>
                      Destaque de Sintaxe: O editor reconhece automaticamente a linguagem do arquivo ativo e aplica o
                      destaque de sintaxe apropriado.
                    </li>
                    <li>Tema Escuro: O editor possui um tema escuro para conforto visual.</li>
                  </ul>
                </CardContent>
              </Card>
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>1.2. Prévia Editável</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-2">
                    Esta seção exibe uma prévia interativa do seu arquivo HTML ativo. Você pode clicar em qualquer
                    elemento nesta prévia para:
                  </p>
                  <ul className="list-disc list-inside ml-4">
                    <li>
                      Rolar o Editor: O editor de código rolará automaticamente para a linha correspondente ao elemento
                      clicado.
                    </li>
                    <li>
                      Destacar Código: O trecho de código do elemento clicado será destacado no editor para facilitar a
                      visualização.
                    </li>
                    <li>
                      Edição Direta: Você pode editar o conteúdo de texto diretamente nesta prévia. As alterações serão
                      refletidas no editor de código e salvas no arquivo HTML ativo.
                    </li>
                  </ul>
                  <p className="mt-2">
                    O fundo da prévia editável é de cor "gema amarela" (`bg-yellow-300` no modo claro e `bg-yellow-700`
                    no modo escuro) para diferenciá-la da prévia em tempo real.
                  </p>
                </CardContent>
              </Card>
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>1.3. Prévia em Tempo Real</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-2">
                    Esta seção exibe uma prévia isolada e não interativa do seu arquivo HTML ativo. É útil para ver como
                    seu código se comporta em um ambiente de navegador "limpo", sem as sobreposições ou interações do
                    editor.
                  </p>
                  <ul className="list-disc list-inside ml-4">
                    <li>
                      Visualização Isolada: As interações de clique e edição não funcionam aqui, proporcionando uma
                      visão fiel do resultado final.
                    </li>
                    <li>
                      Atualização Automática: A prévia é atualizada automaticamente conforme você faz alterações no
                      código.
                    </li>
                  </ul>
                </CardContent>
              </Card>
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>1.4. Código do Elemento Selecionado</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>
                    Quando você clica em um elemento na "Prévia Editável", o código HTML completo desse elemento
                    (incluindo suas tags e atributos) é exibido nesta seção. Isso é útil para inspecionar rapidamente a
                    estrutura de um elemento específico.
                  </p>
                </CardContent>
              </Card>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="section-header" key="section-header">
            {" "}
            {/* Adicionado key */}
            <AccordionTrigger className="text-xl font-semibold">2. Funcionalidades do Cabeçalho</AccordionTrigger>
            <AccordionContent>
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>2.1. Carregar Arquivos</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>
                    Use o botão "Carregar Arquivos" para importar arquivos `.html`, `.css` e `.js` do seu computador
                    para o editor. Você pode selecionar múltiplos arquivos de uma vez. Os arquivos carregados são
                    armazenados na memória do navegador.
                  </p>
                </CardContent>
              </Card>
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>2.2. Seletor de Arquivos (Dropdown)</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>
                    Este dropdown exibe todos os arquivos que você carregou ou que estão pré-carregados (como
                    `index.html`, `style.css`, `script.js`, `about.html`). Clique em um nome de arquivo para abri-lo no
                    "Editor de Código" e começar a editá-lo.
                  </p>
                </CardContent>
              </Card>
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>2.3. Seletor de Prévia (Dropdown)</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>
                    Este dropdown permite que você escolha qual arquivo HTML carregado será exibido nas seções "Prévia
                    Editável" e "Prévia em Tempo Real". Isso é útil se você tiver várias páginas HTML em seu projeto
                    (ex: `index.html`, `about.html`).
                  </p>
                </CardContent>
              </Card>
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>2.4. Inserir Elemento (Dropdown)</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-2">
                    Esta funcionalidade permite inserir rapidamente snippets de código HTML comuns no seu arquivo HTML
                    ativo, na posição atual do cursor no editor. Após a inserção, o cursor é posicionado no local mais
                    relevante para edição.
                  </p>
                  <ul className="list-disc list-inside ml-4">
                    <li>Ícone (Estrela): Insere um SVG de um ícone de estrela.</li>
                    <li>
                      Imagem: Insere uma tag &lt;img&gt; com um placeholder. Lembre-se de substituir o `src` e o `alt`
                      para sua imagem real.
                    </li>
                    <li>
                      Vídeo: Insere uma tag &lt;video&gt; com um vídeo de exemplo. Substitua o `src` pelo seu arquivo de
                      vídeo.
                    </li>
                    <li>
                      Slider (Estrutura): Insere uma estrutura básica de `div`s para um slider. Note que esta é apenas a
                      estrutura HTML; você precisará adicionar CSS e JavaScript para torná-lo funcional.
                    </li>
                  </ul>
                </CardContent>
              </Card>
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>2.5. Salvar HTML Ativo</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>
                    Clique neste botão para baixar o conteúdo atual do arquivo HTML que está sendo exibido nas prévias
                    para o seu computador. O arquivo será salvo com o nome do arquivo HTML ativo (ex: `index.html`).
                  </p>
                </CardContent>
              </Card>
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>2.6. Limpar Tudo</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-2">
                    Este botão permite redefinir o editor para o seu estado inicial, removendo todos os arquivos
                    carregados e voltando aos arquivos padrão (`index.html`, `style.css`, `script.js`, `about.html`).
                  </p>
                  <p>
                    Confirmação: Para evitar perda acidental de dados, um botão de confirmação aparecerá. Você deve
                    clicar em "Confirmar Limpeza" para prosseguir ou "Cancelar" para abortar a operação.
                  </p>
                </CardContent>
              </Card>
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>2.7. Ocultar/Mostrar Código</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>
                    Alterna a visibilidade do "Editor de Código". Se você preferir focar apenas nas prévias, pode
                    ocultar o editor.
                  </p>
                </CardContent>
              </Card>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="section-files" key="section-files">
            {" "}
            {/* Adicionado key */}
            <AccordionTrigger className="text-xl font-semibold">3. Gerenciamento de Arquivos</AccordionTrigger>
            <AccordionContent>
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>3.1. Arquivos em Memória</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-2">
                    Todos os arquivos que você carrega ou edita são mantidos na memória do seu navegador. Isso significa
                    que as alterações são instantâneas, mas não são salvas permanentemente no seu disco rígido até que
                    você use a função "Salvar HTML Ativo".
                  </p>
                  <p>
                    Importante: Se você fechar ou recarregar a página sem salvar, suas alterações não salvas serão
                    perdidas (a menos que você use a função "Limpar Tudo" que redefine para o estado inicial).
                  </p>
                </CardContent>
              </Card>
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>3.2. Injeção de CSS e JS</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>
                    Para que suas prévias funcionem corretamente, o editor injeta o conteúdo dos arquivos `style.css` e
                    `script.js` (se existirem) diretamente no HTML da prévia. Isso simula como um navegador renderizaria
                    uma página com esses arquivos vinculados.
                  </p>
                </CardContent>
              </Card>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="section-responsiveness" key="section-responsiveness">
            {" "}
            {/* Adicionado key */}
            <AccordionTrigger className="text-xl font-semibold">4. Responsividade</AccordionTrigger>
            <AccordionContent>
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>4.1. Adaptação à Tela</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-2">
                    Tanto o layout do editor quanto as prévias (Editável e em Tempo Real) são projetados para serem
                    responsivos. Isso significa que eles se ajustam automaticamente ao tamanho da sua tela, seja em um
                    desktop, tablet ou celular, sem cortar o conteúdo.
                  </p>
                  <p>
                    Uma meta tag `viewport` e regras CSS básicas são injetadas no HTML da prévia para garantir que seu
                    conteúdo também se adapte bem a diferentes dispositivos.
                  </p>
                </CardContent>
              </Card>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="section-footer" key="section-footer">
            {" "}
            {/* Adicionado key */}
            <AccordionTrigger className="text-xl font-semibold">5. Rodapé</AccordionTrigger>
            <AccordionContent>
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>5.1. Informações de Contato</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-2">
                    O rodapé na parte inferior da página contém informações de contato e direitos autorais.
                  </p>
                  <ul className="list-disc list-inside ml-4">
                    <li>Localização: Gsystem End Salvador Bahia</li>
                    <li>WhatsApp: Um link clicável para iniciar uma conversa no WhatsApp com o número fornecido.</li>
                    <li>Direitos Autorais: Informações de copyright da Gsystem.</li>
                  </ul>
                </CardContent>
              </Card>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="section-tips" key="section-tips">
            {" "}
            {/* Adicionado key */}
            <AccordionTrigger className="text-xl font-semibold">6. Dicas e Solução de Problemas</AccordionTrigger>
            <AccordionContent>
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>6.1. Imagens e Mídia</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-2">
                    Para usar imagens ou vídeos, você pode inserir os elementos através do dropdown "Inserir Elemento".
                    Lembre-se de que, para que as imagens e vídeos apareçam, eles precisam estar acessíveis via URL.
                  </p>
                  <p>
                    Se você estiver usando imagens locais, elas não serão exibidas nas prévias, pois o editor opera no
                    navegador e não tem acesso direto ao seu sistema de arquivos local para servir essas imagens. Use
                    URLs públicas ou placeholders como `/placeholder-image.png` para testes.
                  </p>
                </CardContent>
              </Card>
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>6.2. Edição de CSS e JS</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>
                    Embora o CSS e o JS sejam injetados no HTML da prévia, as edições nesses arquivos são feitas
                    separadamente no "Editor de Código". Certifique-se de ter o arquivo `.css` ou `.js` correto
                    selecionado no dropdown de arquivos para editá-lo.
                  </p>
                </CardContent>
              </Card>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </main>
    </div>
  )
}
