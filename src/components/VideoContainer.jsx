import { useEffect, useRef, useState } from 'react';

const ICE_SERVERS = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };

function VideoContainer({ socket, channelName, role, onStatusChange, sellerVideoExternalRef }) {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);

  const [connected, setConnected] = useState(false);
  const [remoteActive, setRemoteActive] = useState(false);

  useEffect(() => {
    if (!socket || !channelName) return;

    let cancelled = false;

    async function startMedia() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }
        localStreamRef.current = stream;
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;
        onStatusChange?.('connected');
        setConnected(true);
        socket.emit('webrtc-ready', { channelName, role });
      } catch (err) {
        onStatusChange?.('error', 'Camera/mic access denied: ' + err.message);
      }
    }

    function createPeer(initiator) {
      const pc = new RTCPeerConnection(ICE_SERVERS);
      pcRef.current = pc;

      localStreamRef.current?.getTracks().forEach(track => {
        pc.addTrack(track, localStreamRef.current);
      });

      pc.ontrack = (event) => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
          setRemoteActive(true);
          // Expose seller video ref for AR Try-On (audience sees seller as remote)
          if (sellerVideoExternalRef) sellerVideoExternalRef.current = remoteVideoRef.current;
        }
      };

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit('webrtc-ice', { channelName, candidate: event.candidate });
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
          setRemoteActive(false);
        }
      };

      if (initiator) {
        pc.createOffer().then(offer => {
          pc.setLocalDescription(offer);
          socket.emit('webrtc-offer', { channelName, offer });
        });
      }

      return pc;
    }

    socket.on('webrtc-ready', ({ role: peerRole }) => {
      // host initiates the offer when audience is ready
      if (role === 'host' && peerRole === 'audience') {
        createPeer(true);
      } else if (role === 'audience' && peerRole === 'host') {
        createPeer(false);
      }
    });

    socket.on('webrtc-offer', async ({ offer }) => {
      if (!pcRef.current) createPeer(false);
      const pc = pcRef.current;
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit('webrtc-answer', { channelName, answer });
    });

    socket.on('webrtc-answer', async ({ answer }) => {
      await pcRef.current?.setRemoteDescription(new RTCSessionDescription(answer));
    });

    socket.on('webrtc-ice', async ({ candidate }) => {
      try {
        await pcRef.current?.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (_) {}
    });

    startMedia();

    return () => {
      cancelled = true;
      socket.off('webrtc-ready');
      socket.off('webrtc-offer');
      socket.off('webrtc-answer');
      socket.off('webrtc-ice');
      localStreamRef.current?.getTracks().forEach(t => t.stop());
      pcRef.current?.close();
      pcRef.current = null;
      setConnected(false);
      setRemoteActive(false);
    };
  }, [socket, channelName, role]);

  const streamMeta = role === 'host'
    ? { title: 'You are live as seller', subtitle: connected ? (remoteActive ? 'Buyer is connected' : 'Waiting for buyer...') : 'Starting camera...' }
    : { title: 'Live shopping call', subtitle: connected ? (remoteActive ? 'Connected to seller' : 'Waiting for seller...') : 'Starting camera...' };

  return (
    <section className="glass-card overflow-hidden p-3 shadow-[0_0_45px_rgba(59,130,246,0.25)]">
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-slate-900">

        {/* Remote video (main) */}
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className={`h-full w-full object-cover ${remoteActive ? '' : 'hidden'}`}
        />

        {/* Waiting state */}
        {!remoteActive && (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-950 to-slate-800">
            <div className="text-center">
              <p className="text-base font-semibold text-white">Waiting for other participant</p>
              <p className="mt-1 text-sm text-slate-300">Your camera is live. The other person will appear automatically.</p>
            </div>
          </div>
        )}

        {/* Local video (PiP) */}
        <div className="absolute bottom-3 right-3 h-28 w-44 overflow-hidden rounded-xl border border-white/20 bg-black/30">
          <video ref={localVideoRef} autoPlay playsInline muted className="h-full w-full object-cover" />
        </div>

        <div className="pointer-events-none absolute left-3 top-3 rounded-full border border-red-300/35 bg-red-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-red-100">
          Live
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1 pb-1">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-cyan-200">WebRTC</p>
          <h2 className="text-xl font-semibold text-white">{streamMeta.title}</h2>
          <p className="text-sm text-slate-300">{streamMeta.subtitle}</p>
        </div>
        <div className="rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-sm text-slate-200">
          Role: <span className="font-semibold capitalize text-white">{role}</span>
        </div>
      </div>
    </section>
  );
}

export default VideoContainer;
