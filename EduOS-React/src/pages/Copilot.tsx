import { useEffect, useRef, useState } from 'react';
import { copilotService } from '../services/copilotService';
import styles from './Copilot.module.css';

interface ChatMessage {
  sender: 'user' | 'copilot';
  text: string;
}

export default function Copilot() {
  const [userQuestion, setUserQuestion] = useState('');
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);

  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (panel.current) panel.current.scrollTop = panel.current.scrollHeight;
  }, [chat, loading]);

  const sendQuestion = async () => {
    const questionToSend = userQuestion.trim();
    if (loading || !questionToSend) return;

    setChat((prev) => [...prev, { sender: 'user', text: questionToSend }]);
    setUserQuestion('');
    setLoading(true);

    try {
      const res = await copilotService.askQuestion({ question: questionToSend });
      setChat((prev) => [...prev, { sender: 'copilot', text: res.answer }]);
    } catch (err) {
      setUserQuestion(current => current || questionToSend);
      setChat((prev) => [...prev, { sender: 'copilot', text: 'Copilot could not answer. Please retry your question.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.copilotContainer}>
      <div ref={panel} role="log" className={styles.chatWindow}>
        {!chat.length && <p>Ask EduOS a learning question. Your question goes to Groq for an AI answer.</p>}
        {chat.map((message, index) => (
          <div
            key={index}
            className={`${styles.chatMessage} ${
              message.sender === 'user' ? styles.user : styles.copilot
            }`}
          >
            <span>{message.text}</span>
          </div>
        ))}
        {loading && (
          <div className={`${styles.chatMessage} ${styles.copilot}`}>
            <span>Typing...</span>
          </div>
        )}
      </div>

      <div className={styles.chatInput}>
        <input
          maxLength={4000} value={userQuestion}
          onChange={(e) => setUserQuestion(e.target.value)}
          placeholder="Ask your question..."
          onKeyUp={(e) => {
            if (e.key === 'Enter') sendQuestion();
          }}
        />
        <button type="button" disabled={loading || !userQuestion.trim()} onClick={sendQuestion}>
          Send
        </button>
      </div>
    </div>
  );
}
