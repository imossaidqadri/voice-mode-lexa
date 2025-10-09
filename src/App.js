import { useState, useEffect } from 'react';
import { UpliftAIRoom } from '@upliftai/assistants-react';
import { VoiceInterface } from './components/VoiceInterface';
import { customTools } from './tools/customTools';
import './App.css';
import './voice.css';

function App() {
  const [sessionData, setSessionData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Get Assistant ID from environment variable
  const assistantId = process.env.REACT_APP_ASSISTANT_ID;

  const connectToAssistant = async () => {
    if (!assistantId || !assistantId.trim()) {
      setError('Assistant ID not configured. Please set REACT_APP_ASSISTANT_ID in your .env file');
      return;
    }

    setLoading(true);
    setError(null);

    console.log('🔌 Connecting to assistant:', assistantId);
    console.log('🔧 Tools available:', customTools.length);

    try {
      const response = await fetch(
        `https://api.upliftai.org/v1/realtime-assistants/${assistantId}/createPublicSession`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            participantName: 'Voice User',
          }),
        }
      );

      console.log('📡 Session API response status:', response.status);

      if (!response.ok) {
        throw new Error(`Failed to create session: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Session created:', {
        hasToken: !!data.token,
        wsUrl: data.wsUrl
      });
      setSessionData(data);
    } catch (err) {
      setError(err.message || 'Failed to connect to assistant');
      console.error('❌ Connection error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    setSessionData(null);
    setError(null);
  };

  // Auto-connect on mount
  useEffect(() => {
    if (!sessionData && !loading) {
      connectToAssistant();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="App">
      {error && (
        <div className="error-overlay">
          <div className="error-content">
            <div className="error-message">{error}</div>
            <button onClick={connectToAssistant} className="retry-button">
              Retry Connection
            </button>
          </div>
        </div>
      )}

      {loading && !error && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
          <p className="loading-text">Connecting to Voice Assistant...</p>
        </div>
      )}

      {sessionData && (
        <UpliftAIRoom
          token={sessionData.token}
          serverUrl={sessionData.wsUrl}
          connect={true}
          audio={true}
          video={false}
          tools={customTools}
          onDisconnected={handleDisconnect}
          onToolsChange={(tools) => {
            console.log('🔧 Tools changed:', tools.map(t => t.name));
          }}
          onConnectionChange={(connected, agentIdentity) => {
            console.log('🔌 Connection changed:', { connected, agentIdentity });
          }}
        >
          <VoiceInterface onDisconnect={handleDisconnect} />
        </UpliftAIRoom>
      )}
    </div>
  );
}

export default App;
