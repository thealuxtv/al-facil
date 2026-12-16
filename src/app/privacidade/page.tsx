import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, V } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Política de privacidade — AL Fácil" };

export default function PrivacidadePage() {
  return (
    <LegalPage
      title="Política de privacidade"
      intro={
        <p>
          Esta página explica que dados pessoais o AL Fácil trata, para quê, durante quanto tempo e que direitos tens.
          Há duas situações diferentes: os dados de quem cria conta (os anfitriões) e os dados dos hóspedes que fazem
          check-in. Se és hóspede, vai diretamente para <a href="#hospedes" className="text-brand underline">a secção dos hóspedes</a>.
        </p>
      }
    >
      <h2 id="responsavel">1. Quem somos</h2>
      <p>
        O AL Fácil é explorado por <V k="owner" />, NIF <V k="nif" />, com morada em <V k="address" />. Para qualquer
        questão sobre privacidade, escreve para <V k="email" />.
      </p>

      <h2 id="anfitrioes">2. Dados dos anfitriões</h2>
      <p>Quando crias conta e usas o AL Fácil, somos responsáveis pelo tratamento dos seguintes dados:</p>
      <table>
        <thead>
          <tr><th>Dados</th><th>Para quê</th><th>Fundamento</th></tr>
        </thead>
        <tbody>
          <tr><td>Email e palavra-passe (guardada cifrada)</td><td>Criar e proteger a tua conta</td><td>Execução do contrato</td></tr>
          <tr><td>Casas: nome, município, n.º de registo, links de calendário, horários, preços de limpeza</td><td>Prestar o serviço</td><td>Execução do contrato</td></tr>
          <tr><td>Nome e contacto da tua equipa de limpeza</td><td>Mostrar a agenda de limpezas a cada pessoa</td><td>Execução do contrato</td></tr>
          <tr><td>Receitas, comissões e despesas que introduzes</td><td>Calcular os teus relatórios</td><td>Execução do contrato</td></tr>
          <tr><td>Registos técnicos (endereço IP, data e hora de acesso)</td><td>Segurança e resolução de erros</td><td>Interesse legítimo</td></tr>
          <tr><td>Dados de faturação, quando existirem planos pagos</td><td>Faturar a subscrição</td><td>Obrigação legal</td></tr>
        </tbody>
      </table>
      <p>
        Usamos o teu email para te enviar avisos do serviço (por exemplo, o resumo diário de reservas). Não enviamos
        publicidade sem a tua autorização e não vendemos dados a ninguém.
      </p>

      <h2 id="hospedes">3. Dados dos hóspedes</h2>
      <p>
        Quando um hóspede preenche o check-in online, o responsável pelo tratamento é o anfitrião que o recebe. O AL
        Fácil atua como subcontratante: guarda e organiza os dados por conta do anfitrião e segundo as suas
        instruções, nos termos do artigo 28.º do RGPD e dos <Link href="/termos#dados">Termos de serviço</Link>.
      </p>
      <h3>Que dados são recolhidos</h3>
      <ul>
        <li>Nome completo, data de nascimento e nacionalidade;</li>
        <li>Tipo, número e país emissor do documento de identificação;</li>
        <li>País de residência;</li>
        <li>Email e telemóvel do hóspede principal, se os indicar (são opcionais). O telemóvel também pode ser introduzido pelo anfitrião a partir da reserva na plataforma.</li>
      </ul>
      <p>Não guardamos fotografias nem cópias de documentos.</p>
      <h3>Para quê</h3>
      <ul>
        <li>
          Cumprir a obrigação legal do anfitrião de comunicar o alojamento de cidadãos estrangeiros através do sistema
          SIBA (artigos 15.º e 16.º da Lei n.º 23/2007, de 4 de julho);
        </li>
        <li>Calcular a taxa turística municipal, que pode depender da idade e do número de noites;</li>
        <li>Enviar ao hóspede as informações de chegada e o guia da casa, por email ou pelo WhatsApp do próprio anfitrião. As mensagens de WhatsApp saem do telemóvel do anfitrião e não passam pelos nossos servidores.</li>
      </ul>
      <p>
        O fundamento é o cumprimento de uma obrigação legal do anfitrião e, no caso do email e do telemóvel, o
        consentimento do hóspede ou o interesse legítimo do anfitrião em comunicar sobre a estadia. O hóspede pode
        pedir a qualquer momento ao anfitrião que deixe de o contactar.
      </p>
      <h3>Durante quanto tempo</h3>
      <p>
        Os dados dos hóspedes são apagados automaticamente um ano depois da data de saída, que é o prazo de
        conservação previsto para os boletins de alojamento.
      </p>
      <h3>Os teus direitos enquanto hóspede</h3>
      <p>
        Para aceder, corrigir ou apagar os teus dados, contacta o anfitrião. Se nos escreveres diretamente, passamos o
        pedido ao anfitrião e ajudamo-lo a responder.
      </p>

      <h2 id="subcontratantes">4. Quem nos ajuda a prestar o serviço</h2>
      <p>Recorremos a estes fornecedores, que só tratam dados na medida necessária ao serviço:</p>
      <table>
        <thead>
          <tr><th>Fornecedor</th><th>Função</th><th>Onde</th></tr>
        </thead>
        <tbody>
          <tr><td>Supabase</td><td>Base de dados e autenticação</td><td><V k="dbRegion" /></td></tr>
          <tr><td>Netlify</td><td>Alojamento do site</td><td>Estados Unidos e rede global</td></tr>
          <tr><td>GitHub (Microsoft)</td><td>Tarefas automáticas e cópias de segurança cifradas</td><td>Estados Unidos</td></tr>
          <tr><td>Anthropic</td><td>Organizar e traduzir o guia do hóspede, a partir do texto que o anfitrião escreve sobre a casa. Nunca recebe dados de hóspedes.</td><td>Estados Unidos</td></tr>
          <tr><td>Resend</td><td>Envio de emails do serviço</td><td>Estados Unidos</td></tr>
        </tbody>
      </table>
      <p>
        Quando há transferência de dados para fora do Espaço Económico Europeu, esta assenta em cláusulas contratuais-tipo
        aprovadas pela Comissão Europeia ou no Quadro de Privacidade de Dados UE-EUA, conforme o fornecedor.
      </p>
      <p>
        Os dados podem ainda ser comunicados a autoridades quando a lei o exija. A comunicação ao SIBA é feita pelo
        anfitrião.
      </p>

      <h2 id="seguranca">5. Segurança</h2>
      <ul>
        <li>Ligações sempre cifradas (HTTPS);</li>
        <li>Cada anfitrião só tem acesso aos dados das suas casas, regra aplicada na própria base de dados;</li>
        <li>Os links de check-in, de limpeza e do guia são longos e aleatórios, e o de check-in fecha depois de usado;</li>
        <li>Cópias de segurança diárias, cifradas antes de serem guardadas e apagadas ao fim de 30 dias.</li>
      </ul>

      <h2 id="conservacao">6. Durante quanto tempo guardamos os dados</h2>
      <ul>
        <li>Dados da conta e das casas: enquanto a conta estiver ativa. Se a apagares (em Definições), desaparecem de imediato da base de dados e das cópias de segurança no prazo de 30 dias;</li>
        <li>Dados dos hóspedes: um ano após a saída, como descrito acima;</li>
        <li>Faturas, quando existirem: o prazo exigido pela lei fiscal.</li>
      </ul>

      <h2 id="cookies">7. Cookies</h2>
      <p>
        Usamos apenas os cookies necessários para manter a sessão iniciada. Não usamos cookies de publicidade nem de
        análise de tráfego, por isso não precisas de os aceitar.
      </p>

      <h2 id="direitos">8. Os teus direitos</h2>
      <p>
        Podes pedir acesso, retificação, apagamento, limitação ou portabilidade dos teus dados, e opor-te a tratamentos
        baseados em interesse legítimo. Escreve para <V k="email" />. Respondemos no prazo de um mês.
      </p>
      <p>
        Tens também o direito de apresentar reclamação à Comissão Nacional de Proteção de Dados (CNPD), em{" "}
        <a href="https://www.cnpd.pt" rel="noopener">www.cnpd.pt</a>.
      </p>

      <h2 id="alteracoes">9. Alterações</h2>
      <p>
        Se esta política mudar de forma relevante, avisamos os anfitriões por email antes de as alterações entrarem em
        vigor. A data da última atualização está no topo da página.
      </p>
    </LegalPage>
  );
}
