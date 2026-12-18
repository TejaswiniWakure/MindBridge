import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Mic, MicOff, Video, VideoOff, PhoneOff, ShieldCheck, ArrowLeft, UserCheck, X } from 'lucide-react';

const ICE_CONFIG = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
};

export const VideoSession = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sessionInfo, setSessionInfo] = useState(null);
  const [connected, setConnected] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);

  // Waiting room / admit state
  const [admitted, setAdmitted] = useState(false);
  const [declined, setDeclined] = useState(false);
  const [joinRequested, setJoinRequested] = useState(false);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const pcRef = useRef(null);
  const streamRef = useRef(null);
  const lastTsRef = useRef(0);
  const sessionInfoRef = useRef(null);

  const setupPeerConnection = (stream) => {
    if (pcRef.current) return pcRef.current;
    const pc = new RTCPeerConnection(ICE_CONFIG);
    pcRef.current = pc;

    stream.getTracks().forEach((track) => pc.addTrack(track, stream));

    pc.ontrack = (event) => {
      if (remoteVideoRef.current && event.streams[0]) {
        remoteVideoRef.current.srcObject = event.streams[0];
        setConnected(true);
      }
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        API.post(`/bookings/${id}/signal`, {
          type: 'candidate',
          payload: event.candidate
        }).catch(() => {});
      }
    };

    return pc;
  };

  useEffect(() => {
    let pollTimer = null;
    let active = true;

    const init = async () => {
      try {
        const { data } = await API.get(`/bookings/${id}/session-access`);
        if (!active) return;
        setSessionInfo(data);
        sessionInfoRef.current = data;
        setLoading(false);

        if (data.roleInSession === 'therapist') {
          setAdmitted(true);
          await API.post(`/bookings/${id}/signal`, { type: 'reset' });
        } else {
          // Patient immediately sends join_request so therapist sees it even before camera/mic resolves
          await API.post(`/bookings/${id}/signal`, { type: 'join_request' });
        }

        let stream = null;
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        } catch {
          try {
            stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          } catch {
            stream = new MediaStream();
          }
        }
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        pollTimer = setInterval(async () => {
          try {
            const res = await API.get(`/bookings/${id}/signal?since=${lastTsRef.current}`);
            const signals = res.data?.signals || [];
            for (const sig of signals) {
              if (sig.ts > lastTsRef.current) lastTsRef.current = sig.ts;

              if (sig.type === 'join_request' && data.roleInSession === 'therapist') {
                setJoinRequested(true);
              } else if (sig.type === 'admitted' && data.roleInSession === 'patient') {
                setAdmitted(true);
                setupPeerConnection(stream);
              } else if (sig.type === 'declined' && data.roleInSession === 'patient') {
                setDeclined(true);
              } else if (sig.type === 'offer' && data.roleInSession === 'patient') {
                const pc = setupPeerConnection(stream);
                await pc.setRemoteDescription(new RTCSessionDescription(sig.payload));
                const answer = await pc.createAnswer();
                await pc.setLocalDescription(answer);
                await API.post(`/bookings/${id}/signal`, { type: 'answer', payload: answer });
              } else if (sig.type === 'answer' && data.roleInSession === 'therapist') {
                if (pcRef.current && !pcRef.current.currentRemoteDescription) {
                  await pcRef.current.setRemoteDescription(new RTCSessionDescription(sig.payload));
                }
              } else if (sig.type === 'candidate' && pcRef.current) {
                await pcRef.current.addIceCandidate(new RTCIceCandidate(sig.payload)).catch(() => {});
              }
            }
          } catch {
            // ignore transient polling errors
          }
        }, 1200);
      } catch (err) {
        if (!active) return;
        setError(err.response?.data?.message || 'Unable to join this session.');
        setLoading(false);
      }
    };

    init();

    return () => {
      active = false;
      if (pollTimer) clearInterval(pollTimer);
      if (pcRef.current) pcRef.current.close();
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, [id]);

  // Attach local stream whenever video element mounts
  useEffect(() => {
    if (localVideoRef.current && streamRef.current) {
      localVideoRef.current.srcObject = streamRef.current;
    }
  }, [admitted, loading]);

  const handleAdmitPatient = async () => {
    if (!streamRef.current) return;
    setJoinRequested(false);
    await API.post(`/bookings/${id}/signal`, { type: 'admitted' });
    const pc = setupPeerConnection(streamRef.current);
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await API.post(`/bookings/${id}/signal`, { type: 'offer', payload: offer });
  };

  const handleDeclinePatient = async () => {
    setJoinRequested(false);
    await API.post(`/bookings/${id}/signal`, { type: 'declined' });
  };

  const toggleMic = () => {
    const audioTrack = streamRef.current?.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      setMicOn(audioTrack.enabled);
    }
  };

  const toggleCam = () => {
    const videoTrack = streamRef.current?.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      setCamOn(videoTrack.enabled);
    }
  };

  const endCall = () => {
    if (pcRef.current) pcRef.current.close();
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    navigate(-1);
  };

  if (loading) return <LoadingSpinner fullPage />;

  if (error || declined) {
    return (
      <div className="min-h-screen bg-[#111111] text-white flex items-center justify-center p-4">
        <div className="bg-[#1C1C1E] border border-[#2C2C2E] rounded-3xl p-8 max-w-md w-full text-center space-y-4">
          <ShieldCheck className="w-10 h-10 text-amber-400 mx-auto" />
          <h2 className="text-xl font-bold">{declined ? 'Call Declined' : 'Session Access Restricted'}</h2>
          <p className="text-sm text-gray-300">
            {declined ? 'Your therapist is unable to admit the call right now.' : error}
          </p>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-white text-[#111111] rounded-full text-sm font-semibold"
          >
            <ArrowLeft size={15} /> Go Back
          </button>
        </div>
      </div>
    );
  }

  const isTherapist = sessionInfo?.roleInSession === 'therapist';

  return (
    <div className="min-h-screen bg-[#111111] text-white flex flex-col">
      {/* Top Bar */}
      <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full">
            <ShieldCheck size={14} /> Encrypted Mindwell Room
          </span>
          <span className="text-sm font-semibold text-white">
            Session with {sessionInfo?.partnerName}
          </span>
        </div>
        <span className="text-xs text-gray-400">
          {!admitted
            ? `Waiting for ${sessionInfo?.partnerName} to admit you...`
            : connected
            ? 'Connected'
            : `Waiting for ${sessionInfo?.partnerName}...`}
        </span>
      </div>

      {/* Therapist Admit Request Banner */}
      {isTherapist && joinRequested && (
        <div className="mx-auto mt-4 bg-white text-[#111111] rounded-2xl px-5 py-3.5 shadow-xl flex flex-wrap items-center gap-4 z-20">
          <p className="text-sm font-semibold">
            {sessionInfo?.partnerName} is waiting to join the video call.
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={handleAdmitPatient}
              className="px-4 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <UserCheck size={14} /> Accept & Admit
            </button>
            <button
              onClick={handleDeclinePatient}
              className="px-3.5 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold flex items-center gap-1"
            >
              <X size={14} /> Decline
            </button>
          </div>
        </div>
      )}

      {/* Video Stage */}
      <div className="flex-1 relative p-4 md:p-6 flex items-center justify-center">
        <div className="w-full max-w-5xl h-[70vh] bg-[#1C1C1E] rounded-3xl overflow-hidden relative border border-white/10 flex items-center justify-center">
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
          />
          {!connected && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-300 pointer-events-none px-4 text-center">
              <p className="text-base font-semibold mb-1">
                {!admitted
                  ? 'Waiting Room'
                  : isTherapist
                  ? `Waiting for ${sessionInfo?.partnerName} to join...`
                  : 'Connecting...'}
              </p>
              <p className="text-xs text-gray-400">
                {!admitted
                  ? `${sessionInfo?.partnerName} will accept your request to start the video call.`
                  : 'Your encrypted peer-to-peer room is ready.'}
              </p>
            </div>
          )}

          {/* Local PiP */}
          <div className="absolute bottom-4 right-4 w-40 md:w-52 h-28 md:h-36 bg-black rounded-2xl overflow-hidden border border-white/20 shadow-xl">
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="pb-8 flex items-center justify-center gap-4">
        <button
          onClick={toggleMic}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
            micOn ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-red-600 text-white'
          }`}
        >
          {micOn ? <Mic size={20} /> : <MicOff size={20} />}
        </button>
        <button
          onClick={toggleCam}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
            camOn ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-red-600 text-white'
          }`}
        >
          {camOn ? <Video size={20} /> : <VideoOff size={20} />}
        </button>
        <button
          onClick={endCall}
          className="px-6 h-12 rounded-full bg-red-600 hover:bg-red-700 text-white font-semibold text-sm flex items-center gap-2"
        >
          <PhoneOff size={18} /> End Call
        </button>
      </div>
    </div>
  );
};
