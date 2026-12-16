import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, V } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Termos de serviço — AL Fácil" };

export default function TermosPage() {
  return (
    <LegalPage
      title="Termos de serviço"
      intro={
        <p>
          Estes termos regem a utilização do AL Fácil. Ao criar conta, aceitas estas condições e a{" "}
          <Link href="/privacidade" className="text-brand underline">Política de privacidade</Link>.
        </p>
      }
    >
      <h2 id="servico">1. O serviço</h2>
      <p>
        O AL Fácil é um software online, fornecido por <V k="owner" /> (NIF <V k="nif" />), que ajuda quem explora
        alojamento local a organizar reservas, recolher os dados dos hóspedes, preparar os boletins SIBA, calcular a
        taxa turística, planear limpezas e comunicar com os hóspedes.
      </p>
      <p>
        O serviço destina-se a quem explora alojamento local no âmbito da sua atividade. Tens de ter pelo menos 18 anos
        para criar conta.
      </p>

      <h2 id="conta">2. A tua conta</h2>
      <ul>
        <li>És responsável por manter a palavra-passe em segredo e por tudo o que é feito com a tua conta;</li>
        <li>Os dados que introduzes (casas, n.º de registo, municípios, valores) têm de ser verdadeiros e estar atualizados;</li>
        <li>Se suspeitares de acesso indevido, avisa-nos de imediato para <V k="email" />.</li>
      </ul>

      <h2 id="planos">3. Planos, pagamento e cancelamento</h2>
      <ul>
        <li>Os planos e preços em vigor estão publicados na <Link href="/#precos">página inicial</Link>;</li>
        <li>A subscrição é mensal, paga antecipadamente, e renova-se automaticamente até a cancelares;</li>
        <li>Não há fidelização nem custos de adesão. Podes cancelar a qualquer momento e manténs o acesso até ao fim do período já pago;</li>
        <li>Períodos gratuitos e ofertas de lançamento terminam na data indicada no momento da adesão;</li>
        <li>Se os preços mudarem, avisamos por email com pelo menos 30 dias de antecedência. Podes cancelar antes de o novo preço se aplicar.</li>
      </ul>

      <h2 id="responsabilidades">4. O que continua a ser responsabilidade do anfitrião</h2>
      <p>O AL Fácil prepara a informação, mas as obrigações legais do alojamento local continuam a ser tuas. Em particular:</p>
      <ul>
        <li>
          <strong>SIBA:</strong> o AL Fácil prepara os boletins e o ficheiro de exportação. Cabe-te submetê-los no
          portal dentro do prazo legal e confirmar que foram aceites;
        </li>
        <li>
          <strong>Taxa turística:</strong> os valores e regras de cada município são indicativos. Confirma-os junto da
          tua câmara municipal e faz a declaração e o pagamento nos prazos definidos;
        </li>
        <li>
          <strong>Guia do hóspede:</strong> o texto organizado e traduzido pela inteligência artificial pode conter erros.
          Revê-o antes de o partilhar;
        </li>
        <li>
          <strong>Informar os hóspedes:</strong> deves informar os teus hóspedes sobre o tratamento dos seus dados, por
          exemplo indicando a nossa <Link href="/privacidade#hospedes">Política de privacidade</Link>.
        </li>
      </ul>

      <h2 id="dados">5. Tratamento de dados dos hóspedes</h2>
      <p>
        Em relação aos dados dos teus hóspedes, és o responsável pelo tratamento e o AL Fácil é o subcontratante. Esta
        secção constitui o acordo previsto no artigo 28.º do RGPD. O AL Fácil compromete-se a:
      </p>
      <ul>
        <li>Tratar os dados apenas para prestar o serviço e segundo as tuas instruções, dadas através da utilização da app;</li>
        <li>Garantir que quem tem acesso aos dados está obrigado a confidencialidade;</li>
        <li>Aplicar as medidas de segurança descritas na <Link href="/privacidade#seguranca">Política de privacidade</Link>;</li>
        <li>
          Recorrer apenas aos subcontratantes ali indicados, avisando-te de alterações com antecedência para que te
          possas opor;
        </li>
        <li>Ajudar-te a responder a pedidos dos hóspedes e a cumprir as tuas obrigações de segurança e notificação;</li>
        <li>Avisar-te sem demora injustificada se ocorrer uma violação de dados que afete os teus hóspedes;</li>
        <li>Apagar os dados um ano após a saída de cada hóspede, ou quando apagares a conta;</li>
        <li>Disponibilizar a informação necessária para demonstrar o cumprimento destas obrigações.</li>
      </ul>

      <h2 id="utilizacao">6. Utilização aceitável</h2>
      <p>
        Não podes usar o AL Fácil para fins ilegais, para recolher dados que não sejam necessários ao alojamento, para
        tentar aceder a contas de terceiros ou para sobrecarregar o serviço. Podemos suspender contas que violem estas
        regras, avisando-te sempre que possível.
      </p>

      <h2 id="disponibilidade">7. Disponibilidade e alterações ao serviço</h2>
      <p>
        Fazemos o possível para manter o serviço sempre disponível, mas podem existir interrupções para manutenção ou
        por falhas de fornecedores. Podemos melhorar ou alterar funcionalidades. Se retirarmos uma funcionalidade
        essencial do teu plano, avisamos com antecedência.
      </p>

      <h2 id="responsabilidade">8. Limitação de responsabilidade</h2>
      <p>
        O AL Fácil é uma ferramenta de apoio e não substitui a tua verificação. Não respondemos por coimas ou prejuízos
        resultantes de boletins não submetidos, declarações feitas fora de prazo ou dados introduzidos de forma errada.
      </p>
      <p>
        Fora dos casos de dolo ou negligência grave, a nossa responsabilidade total está limitada ao valor que pagaste
        nos 12 meses anteriores ao facto que lhe deu origem.
      </p>

      <h2 id="fim">9. Fim do contrato e os teus dados</h2>
      <p>
        Podes apagar a conta a qualquer momento. Antes disso, podes exportar os teus dados (por exemplo, o ficheiro
        SIBA e os relatórios). Depois de apagada a conta, os dados são eliminados como descrito na{" "}
        <Link href="/privacidade#conservacao">Política de privacidade</Link>.
      </p>

      <h2 id="lei">10. Alterações, lei e contactos</h2>
      <p>
        Se estes termos mudarem de forma relevante, avisamos por email pelo menos 30 dias antes. Aplica-se a lei
        portuguesa. Para qualquer questão, escreve para <V k="email" />.
      </p>
    </LegalPage>
  );
}
