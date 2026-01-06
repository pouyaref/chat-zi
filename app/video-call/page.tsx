"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { PhoneOff, Phone, RotateCcw, Video, VideoOff, Mic, MicOff } from "lucide-react";
import io, { Socket } from "socket.io-client";

interface PeerConnection {
  peer: RTCPeerConnection;
  stream: MediaStream | null;
}

export default function VideoCallPage() {
  const [isConnected, setIsConnected] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isInCall, setIsInCall] = useState(false);
  const [partnerFound, setPartnerFound] = useState(false);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const socketRef = useRef<Socket | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const router = useRouter();

  useEffect(() => {
    // بررسی احراز هویت
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/";
      return;
    }

    // اتصال به Socket.io server
    // در production باید آدرس سرور واقعی را بگذارید
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001", {
      auth: { token },
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Connected to server");
      setIsConnected(true);
    });

    socket.on("disconnect", () => {
      console.log("Disconnected from server");
      setIsConnected(false);
    });

    socket.on("partner-found", ({ partnerId }) => {
      console.log("Partner found:", partnerId);
      setPartnerFound(true);
      setIsSearching(false);
      setIsInCall(true);
      // منتظر answer از شریک می‌مانیم
    });

    socket.on("offer", async (offer) => {
      console.log("Received offer from partner");
      setPartnerFound(true);
      setIsSearching(false);
      setIsInCall(true);
      await handleIncomingCall(offer);
    });

    socket.on("answer", async (answer) => {
      if (peerConnectionRef.current) {
        await peerConnectionRef.current.setRemoteDescription(
          new RTCSessionDescription(answer)
        );
      }
    });

    socket.on("ice-candidate", async (candidate) => {
      if (peerConnectionRef.current) {
        await peerConnectionRef.current.addIceCandidate(
          new RTCIceCandidate(candidate)
        );
      }
    });

    socket.on("partner-left", () => {
      handlePartnerLeft();
    });

    // دریافت دسترسی به دوربین و میکروفون
    initializeMedia();

    return () => {
      socket.disconnect();
      cleanup();
    };
  }, [router]);

  const initializeMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      setLocalStream(stream);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error("Error accessing media devices:", error);
      alert("خطا در دسترسی به دوربین یا میکروفون");
    }
  };

  const createPeerConnection = (): RTCPeerConnection => {
    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
      ],
    });

    // اضافه کردن stream محلی
    if (localStream) {
      localStream.getTracks().forEach((track) => {
        pc.addTrack(track, localStream);
      });
    }

    // دریافت stream از شریک
    pc.ontrack = (event) => {
      const stream = event.streams[0];
      setRemoteStream(stream);
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = stream;
      }
    };

    // ارسال ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate && socketRef.current) {
        socketRef.current.emit("ice-candidate", event.candidate);
      }
    };

    return pc;
  };

  const handleIncomingCall = async (offer: RTCSessionDescriptionInit) => {
    // اگر peer connection وجود دارد، از همان استفاده می‌کنیم
    // در غیر این صورت یک جدید می‌سازیم
    let pc = peerConnectionRef.current;
    if (!pc) {
      pc = createPeerConnection();
      peerConnectionRef.current = pc;
    }

    await pc.setRemoteDescription(new RTCSessionDescription(offer));

    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    if (socketRef.current) {
      socketRef.current.emit("answer", answer);
    }
  };

  const startSearch = async () => {
    if (!socketRef.current || !localStream) return;

    setIsSearching(true);
    setPartnerFound(false);
    setIsInCall(false);

    // ایجاد peer connection
    const pc = createPeerConnection();
    peerConnectionRef.current = pc;

    // ایجاد offer
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    // ارسال درخواست برای پیدا کردن شریک
    socketRef.current.emit("search-partner", { offer });
  };

  const stopCall = () => {
    if (socketRef.current) {
      socketRef.current.emit("stop-call");
    }
    handlePartnerLeft();
  };

  const nextPartner = () => {
    stopCall();
    setTimeout(() => {
      startSearch();
    }, 500);
  };

  const handlePartnerLeft = () => {
    setIsInCall(false);
    setPartnerFound(false);
    setIsSearching(false);
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
    setRemoteStream(null);
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoEnabled;
        setVideoEnabled(!videoEnabled);
      }
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioEnabled;
        setAudioEnabled(!audioEnabled);
      }
    }
  };

  const cleanup = () => {
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
    }
  };

  const handleLogout = () => {
    cleanup();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-blue-600 via-blue-800 to-blue-900 max-w-md mx-auto">
      {/* ویدیوی شریک (بزرگ) */}
      <div className="absolute inset-0">
        {remoteStream ? (
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-blue-900/50">
            <div className="text-center">
              {isSearching ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="mx-auto mb-4 h-16 w-16 rounded-full border-4 border-white/30 border-t-white"
                  />
                  <p className="text-xl text-white font-semibold">در حال جستجوی شریک...</p>
                  <p className="text-sm text-white/70 mt-2">لطفاً صبر کنید</p>
                </>
              ) : (
                <>
                  <Video className="mx-auto mb-4 h-16 w-16 text-white/50" />
                  <p className="text-xl text-white font-semibold">در انتظار اتصال...</p>
                  <p className="text-sm text-white/70 mt-2">برای شروع دکمه تماس را بزنید</p>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ویدیوی محلی (کوچک) */}
      {localStream && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute bottom-24 left-4 z-10 h-48 w-64 overflow-hidden rounded-lg border-4 border-white shadow-2xl"
        >
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="h-full w-full object-cover"
          />
        </motion.div>
      )}

      {/* دکمه‌های کنترل */}
      <div className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/80 to-transparent p-6">
        <div className="mx-auto flex max-w-2xl items-center justify-center gap-4">
          {/* دکمه میکروفون */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleAudio}
            className={`rounded-full p-4 shadow-lg ${
              audioEnabled
                ? "bg-white/20 text-white hover:bg-white/30"
                : "bg-red-500 text-white hover:bg-red-600"
            }`}
          >
            {audioEnabled ? (
              <Mic className="h-6 w-6" />
            ) : (
              <MicOff className="h-6 w-6" />
            )}
          </motion.button>

          {/* دکمه دوربین */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleVideo}
            className={`rounded-full p-4 shadow-lg ${
              videoEnabled
                ? "bg-white/20 text-white hover:bg-white/30"
                : "bg-red-500 text-white hover:bg-red-600"
            }`}
          >
            {videoEnabled ? (
              <Video className="h-6 w-6" />
            ) : (
              <VideoOff className="h-6 w-6" />
            )}
          </motion.button>

          {/* دکمه استوپ */}
          {isInCall && (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={stopCall}
              className="rounded-full bg-red-500 p-4 text-white hover:bg-red-600"
            >
              <PhoneOff className="h-6 w-6" />
            </motion.button>
          )}

          {/* دکمه شروع/بعدی */}
          {!isInCall ? (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={startSearch}
              disabled={isSearching || !isConnected}
              className="rounded-full bg-green-500 p-4 text-white hover:bg-green-600 disabled:opacity-50"
            >
              {isSearching ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                >
                  <RotateCcw className="h-6 w-6" />
                </motion.div>
              ) : (
                <Phone className="h-6 w-6" />
              )}
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={nextPartner}
              className="rounded-full bg-blue-500 p-4 text-white hover:bg-blue-600"
            >
              <RotateCcw className="h-6 w-6" />
            </motion.button>
          )}

          {/* دکمه خروج */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleLogout}
            className="rounded-full bg-gray-500 p-4 text-white hover:bg-gray-600 shadow-lg"
          >
            خروج
          </motion.button>
        </div>
      </div>

      {/* وضعیت اتصال */}
      {!isConnected && (
        <div className="absolute top-4 left-4 rounded-lg bg-red-500/80 px-4 py-2 text-white">
          در حال اتصال به سرور...
        </div>
      )}
    </div>
  );
}

