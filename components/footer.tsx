import { PhoneIcon as WhatsappIcon } from "lucide-react" // Importa o ícone do WhatsApp

export default function Footer() {
  const whatsappNumber = "71985232835" // Apenas números para o link
  const displayWhatsapp = "71-98523-2835" // Formato para exibição

  return (
    <footer className="w-full bg-gray-900 dark:bg-gray-950 text-gray-300 dark:text-gray-400 py-6 px-6 mt-8 text-center text-sm md:text-base shadow-lg">
      <div className="container mx-auto flex flex-col md:flex-row justify-center items-center gap-3 md:gap-6">
        <p className="mb-0 text-gray-400 dark:text-gray-500">Gsystem Cidade: Salvador Bahia</p>
        <span className="hidden md:inline-block text-gray-600 dark:text-gray-700">|</span> {/* Separador */}
        <a
          href={`https://wa.me/${whatsappNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-green-400 hover:text-green-300 transition-colors duration-200"
        >
          <WhatsappIcon className="h-5 w-5" />
          <span>Whatsapp: {displayWhatsapp}</span>
        </a>
      </div>
      <div className="mt-4 text-xs text-gray-500 dark:text-gray-600">
        <p>&copy; {new Date().getFullYear()} Gsystem. Todos os direitos reservados.</p>
      </div>
    </footer>
  )
}
