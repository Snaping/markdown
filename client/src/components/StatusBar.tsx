interface StatusBarProps {
  connected: boolean;
  roomName: string;
  wordCount: number;
  versionsCount: number;
}

export default function StatusBar({
  connected,
  roomName,
  wordCount,
  versionsCount,
}: StatusBarProps) {
  return (
    <div className="status-bar">
      <div className="status-bar-left">
        <span>
          <span className={`connected-dot ${connected ? 'online' : 'offline'}`} />
          {connected ? 'Connected' : 'Disconnected'}
        </span>
        <span>Room: {roomName}</span>
        <span>Characters: {wordCount}</span>
      </div>
      <div className="status-bar-right">
        <span>Versions: {versionsCount}</span>
        <span>Markdown</span>
      </div>
    </div>
  );
}