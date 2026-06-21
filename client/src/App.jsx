import { useState, useEffect, useRef } from 'react'
import io from 'socket.io-client'

const socket = io('http://localhost:5001')

function App() {
  const [username, setUsername] = useState('')
  const [roomId, setRoomId] = useState('')
  const [isJoined, setIsJoined] = useState(false)
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [avatar, setAvatar] = useState('')
  const [mediaType, setMediaType] = useState('text') // text, image, audio, video
  const [mediaFile, setMediaFile] = useState(null)
  const [mediaPreview, setMediaPreview] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const fileInputRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const recordingIntervalRef = useRef(null)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleAvatarChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setAvatar(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setMediaFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setMediaPreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const joinRoom = () => {
    if (username && roomId) {
      socket.emit('join_room', { roomId, username, avatar })
      setIsJoined(true)
    }
  }

  useEffect(() => {
    const handleConnect = () => {
      if (isJoined && username && roomId) {
        socket.emit('join_room', { roomId, username, avatar })
      }
    }

    socket.on('connect', handleConnect)

    if (socket.connected && isJoined && username && roomId) {
      handleConnect()
    }

    return () => {
      socket.off('connect', handleConnect)
    }
  }, [isJoined, username, roomId, avatar])

  const sendTextMessage = () => {
    if (message) {
      const messageData = {
        roomId,
        user: username,
        avatar,
        type: 'text',
        message,
      }
      socket.emit('send_message', messageData)
      setMessage('')
    }
  }

  const sendMediaMessage = () => {
    if (mediaFile && mediaPreview) {
      const messageData = {
        roomId,
        user: username,
        avatar,
        type: mediaType,
        message: mediaPreview,
        fileName: mediaFile.name,
      }
      socket.emit('send_message', messageData)
      setMediaFile(null)
      setMediaPreview('')
      setMediaType('text')
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      const chunks = []

      mediaRecorder.ondataavailable = (e) => {
        chunks.push(e.data)
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' })
        const reader = new FileReader()
        reader.onloadend = () => {
          const messageData = {
            roomId,
            user: username,
            avatar,
            type: 'audio',
            message: reader.result,
            fileName: 'voice-note.webm',
          }
          socket.emit('send_message', messageData)
        }
        reader.readAsDataURL(blob)
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
      setRecordingTime(0)
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1)
      }, 1000)
    } catch (err) {
      console.error('Error accessing microphone:', err)
      alert('Could not access microphone. Please check permissions.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      clearInterval(recordingIntervalRef.current)
      setRecordingTime(0)
    }
  }

  useEffect(() => {
    const handleReceive = (data) => {
      setMessages((prev) => [...prev, data])
    }

    socket.on('receive_message', handleReceive)

    return () => {
      socket.off('receive_message', handleReceive)
    }
  }, [])

  const renderMessage = (msg) => {
    const isMe = msg.user === username
    const msgType = msg.type || 'text'
    return (
      <div
        style={{
          ...styles.message,
          alignSelf: isMe ? 'flex-end' : 'flex-start',
          backgroundColor: isMe ? '#e1ffc7' : '#fff',
        }}
      >
        {msg.avatar && (
          <img
            src={msg.avatar}
            alt="avatar"
            style={styles.avatar}
          />
        )}
        <div style={styles.messageContent}>
          <p style={styles.messageUser}>{msg.user}</p>
          {msgType === 'text' && <p>{msg.message}</p>}
          {msgType === 'image' && (
            <img
              src={msg.message}
              alt={msg.fileName}
              style={styles.mediaImage}
              onClick={() => window.open(msg.message, '_blank')}
            />
          )}
          {msgType === 'video' && (
            <video
              src={msg.message}
              controls
              style={styles.mediaVideo}
            />
          )}
          {msgType === 'audio' && (
            <audio
              src={msg.message}
              controls
              style={styles.mediaAudio}
            />
          )}
        </div>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      {!isJoined ? (
        <div style={styles.joinContainer}>
          <h2 style={styles.title}>Join Chat Room</h2>
          <div style={styles.avatarUpload}>
            <label style={styles.avatarLabel}>
              {avatar ? (
                <img src={avatar} alt="avatar" style={styles.avatarPreview} />
              ) : (
                <div style={styles.avatarPlaceholder}>📷</div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                style={{ display: 'none' }}
              />
            </label>
            <p style={styles.avatarHint}>Click to upload profile picture</p>
          </div>
          <input
            style={styles.input}
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            style={styles.input}
            type="text"
            placeholder="Enter room ID"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
          />
          <button style={styles.button} onClick={joinRoom}>
            Join Room
          </button>
        </div>
      ) : (
        <div style={styles.chatContainer}>
          <h3 style={styles.roomTitle}>Room: {roomId}</h3>
          <div style={styles.messages}>
            {messages.map((msg, idx) => (
          <div key={`${msg.user}-${idx}-${msg.type}`}>
            {renderMessage(msg)}
          </div>
        ))}
            <div ref={messagesEndRef} />
          </div>
          <div style={styles.inputArea}>
            {mediaPreview && mediaType !== 'text' && (
              <div style={styles.previewContainer}>
                {mediaType === 'image' && (
                  <img src={mediaPreview} alt="preview" style={styles.previewImage} />
                )}
                {mediaType === 'video' && (
                  <video src={mediaPreview} style={styles.previewVideo} />
                )}
                <button
                  style={styles.removePreview}
                  onClick={() => {
                    setMediaFile(null)
                    setMediaPreview('')
                    setMediaType('text')
                  }}
                >
                  ✕
                </button>
              </div>
            )}
            <div style={styles.inputRow}>
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept="image/*,video/*,audio/*"
                onChange={handleFileChange}
              />
              <button
                style={styles.iconButton}
                onClick={() => fileInputRef.current?.click()}
                title="Attach media"
              >
                📎
              </button>
              {mediaFile && (
                <select
                  style={styles.typeSelect}
                  value={mediaType}
                  onChange={(e) => setMediaType(e.target.value)}
                >
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                  <option value="audio">Audio</option>
                </select>
              )}
              {mediaType === 'text' ? (
                <input
                  style={styles.messageInput}
                  type="text"
                  placeholder="Type a message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendTextMessage()}
                />
              ) : (
                <button style={styles.sendButton} onClick={sendMediaMessage}>
                  Send {mediaType}
                </button>
              )}
              <button
                style={{
                  ...styles.iconButton,
                  backgroundColor: isRecording ? '#ff4444' : undefined,
                }}
                onClick={isRecording ? stopRecording : startRecording}
                title={isRecording ? 'Stop recording' : 'Record voice note'}
              >
                {isRecording ? '⏹️' : '🎤'}
              </button>
              {isRecording && (
                <span style={styles.recordingTime}>
                  {Math.floor(recordingTime / 60)}:{String(recordingTime % 60).padStart(2, '0')}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const styles = {
  container: {
    width: '100%',
    maxWidth: '500px',
    height: '90vh',
    margin: '2rem auto',
    backgroundColor: '#fff',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
  },
  joinContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    justifyContent: 'center',
    height: '100%',
  },
  title: {
    textAlign: 'center',
    color: '#075e54',
  },
  input: {
    padding: '0.75rem 1rem',
    fontSize: '1rem',
    borderRadius: '6px',
    border: '1px solid #ddd',
    outline: 'none',
  },
  button: {
    padding: '0.75rem',
    backgroundColor: '#075e54',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontSize: '1rem',
    cursor: 'pointer',
  },
  chatContainer: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  },
  roomTitle: {
    textAlign: 'center',
    marginBottom: '0.5rem',
    color: '#075e54',
  },
  messages: {
    flex: 1,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    padding: '0.5rem',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    marginBottom: '0.5rem',
  },
  message: {
    display: 'flex',
    gap: '0.5rem',
    padding: '0.6rem',
    borderRadius: '8px',
    maxWidth: '80%',
    wordWrap: 'break-word',
    alignItems: 'flex-start',
  },
  avatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    objectFit: 'cover',
    flexShrink: 0,
  },
  messageContent: {
    flex: 1,
  },
  messageUser: {
    fontSize: '0.75rem',
    fontWeight: 'bold',
    marginBottom: '0.25rem',
    color: '#555',
  },
  inputArea: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  inputRow: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
  },
  messageInput: {
    flex: 1,
    padding: '0.6rem 1rem',
    fontSize: '1rem',
    borderRadius: '6px',
    border: '1px solid #ddd',
    outline: 'none',
  },
  sendButton: {
    padding: '0.6rem 1.2rem',
    backgroundColor: '#075e54',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  iconButton: {
    padding: '0.6rem',
    backgroundColor: '#f0f0f0',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '1.2rem',
    minWidth: '40px',
  },
  typeSelect: {
    padding: '0.5rem',
    borderRadius: '6px',
    border: '1px solid #ddd',
    fontSize: '0.9rem',
  },
  recordingTime: {
    color: '#ff4444',
    fontWeight: 'bold',
    fontSize: '0.9rem',
  },
  avatarUpload: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem',
  },
  avatarLabel: {
    cursor: 'pointer',
  },
  avatarPreview: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '3px solid #075e54',
  },
  avatarPlaceholder: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    backgroundColor: '#f0f0f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '2rem',
    border: '3px solid #ddd',
  },
  avatarHint: {
    fontSize: '0.85rem',
    color: '#666',
    textAlign: 'center',
  },
  previewContainer: {
    position: 'relative',
    alignSelf: 'flex-start',
    marginBottom: '0.5rem',
  },
  previewImage: {
    maxWidth: '200px',
    maxHeight: '150px',
    borderRadius: '8px',
    border: '2px solid #075e54',
  },
  previewVideo: {
    maxWidth: '200px',
    maxHeight: '150px',
    borderRadius: '8px',
    border: '2px solid #075e54',
  },
  removePreview: {
    position: 'absolute',
    top: '-8px',
    right: '-8px',
    backgroundColor: '#ff4444',
    color: '#fff',
    border: 'none',
    borderRadius: '50%',
    width: '20px',
    height: '20px',
    cursor: 'pointer',
    fontSize: '0.8rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaImage: {
    maxWidth: '250px',
    maxHeight: '200px',
    borderRadius: '8px',
    cursor: 'pointer',
    marginTop: '0.25rem',
  },
  mediaVideo: {
    maxWidth: '250px',
    maxHeight: '200px',
    borderRadius: '8px',
    marginTop: '0.25rem',
  },
  mediaAudio: {
    width: '200px',
    marginTop: '0.25rem',
  },
}

export default App