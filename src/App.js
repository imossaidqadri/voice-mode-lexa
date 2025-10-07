import { useState } from 'react';
import { UpliftAIRoom } from '@upliftai/assistants-react';
import AssistantView from './components/AssistantView';
import './App.css';

function App() {
  const [sessionData, setSessionData] = useState(null);
  const [assistantId, setAssistantId] = useState(process.env.REACT_APP_ASSISTANT_ID || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const connectToAssistant = async () => {
    if (!assistantId.trim()) {
      setError('Please enter an Assistant ID');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `https://api.upliftai.org/v1/realtime-assistants/${assistantId}/createPublicSession`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            participantName: 'Demo User',
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to create session: ${response.status}`);
      }

      const data = await response.json();
      setSessionData(data);
    } catch (err) {
      setError(err.message || 'Failed to connect to assistant');
      console.error('Connection error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    setSessionData(null);
    setError(null);
  };

  if (!sessionData) {
    return (
      <div className="App">
        <div className="container">
          <h1>Voice Assistant Demo</h1>

          {error && <div className="error-message">{error}</div>}

          <div className="connect-section">
            <input
              type="text"
              placeholder="Enter Assistant ID"
              value={assistantId}
              onChange={(e) => setAssistantId(e.target.value)}
              className="assistant-id-input"
            />
            <button
              onClick={connectToAssistant}
              disabled={loading}
              className="connect-button"
            >
              {loading ? 'Connecting...' : 'Start Voice Assistant'}
            </button>
            <p className="instructions">
              Enter your Assistant ID and click to start talking with your AI assistant
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <div className="container">
        <h1>Voice Assistant Demo</h1>
        <UpliftAIRoom
          token={sessionData.token}
          serverUrl={sessionData.wsUrl}
          connect={true}
          audio={true}
          video={false}
          onDisconnected={handleDisconnect}
        >
          <AssistantView onDisconnect={handleDisconnect} />
        </UpliftAIRoom>
      </div>
    </div>
  );
}

export default App;
