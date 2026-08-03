import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, PhoneOff, Video, Mic, MicOff } from "lucide-react";
import { useAppStore } from "@/store";
import { useSocket } from "@/contexts/SocketContext";
import apiClient from "@/lib/api-client";
import { CALL_INITIATE_ROUTE, CALL_STATUS_ROUTE } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";

const CallOverlay = () => {
  const socket = useSocket();
  const {
    incomingCall,
    setIncomingCall,
    activeCall,
    setActiveCall,
    userInfo,
  } = useAppStore();
  const [muted, setMuted] = useState(false);
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const lang = userInfo?.language || "en";

  const cleanup = () => {
    localStreamRef.current?.getTracks()?.forEach((track) => track.stop());
    localStreamRef.current = null;
    pcRef.current?.close();
    pcRef.current = null;
  };

  useEffect(() => {
    if (!socket) return;

    const onIce = async ({ candidate }) => {
      if (candidate && pcRef.current) {
        try {
          await pcRef.current.addIceCandidate(candidate);
        } catch (e) {
          console.log(e);
        }
      }
    };

    const onAccepted = async ({ signalData }) => {
      if (pcRef.current && signalData) {
        await pcRef.current.setRemoteDescription(signalData);
      }
    };

    socket.on("ice-candidate", onIce);
    socket.on("call-accepted", onAccepted);
    return () => {
      socket.off("ice-candidate", onIce);
      socket.off("call-accepted", onAccepted);
    };
  }, [socket]);

  const createPeer = async (callType, isInitiator) => {
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
    });
    pcRef.current = pc;

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: callType === "video",
    });
    localStreamRef.current = stream;
    stream.getTracks().forEach((track) => pc.addTrack(track, stream));

    if (localVideoRef.current && callType === "video") {
      localVideoRef.current.srcObject = stream;
    }

    pc.ontrack = (event) => {
      const [remoteStream] = event.streams;
      if (remoteVideoRef.current && callType === "video") {
        remoteVideoRef.current.srcObject = remoteStream;
      }
      if (remoteAudioRef.current) {
        remoteAudioRef.current.srcObject = remoteStream;
      }
    };

    pc.onicecandidate = (event) => {
      if (event.candidate && activeCall?.targetId) {
        socket?.emit("ice-candidate", {
          targetId: activeCall.targetId,
          candidate: event.candidate,
          callId: activeCall.callId,
        });
      }
    };

    if (isInitiator) {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      return offer;
    }
    return pc;
  };

  const startCall = async (calleeId, callType) => {
    try {
      const { data } = await apiClient.post(CALL_INITIATE_ROUTE, {
        calleeId,
        callType,
      });
      const callId = data.call._id;
      setActiveCall({ callId, targetId: calleeId, callType, status: "ringing", isCaller: true });
      const offer = await createPeer(callType, true);
      socket?.emit("call-user", {
        calleeId,
        callType,
        signalData: offer,
        callId,
      });
    } catch (e) {
      console.log(e);
      cleanup();
      setActiveCall(null);
    }
  };

  // Expose startCall globally via store-ish pattern: attach to window for chat-header
  useEffect(() => {
    window.__talkorbitStartCall = startCall;
    return () => {
      delete window.__talkorbitStartCall;
    };
  });

  const acceptCall = async () => {
    if (!incomingCall) return;
    try {
      const { callerId, callType, signalData, callId } = incomingCall;
      setActiveCall({
        callId,
        targetId: callerId,
        callType,
        status: "active",
        isCaller: false,
      });
      setIncomingCall(null);

      await createPeer(callType, false);
      await pcRef.current.setRemoteDescription(signalData);
      const answer = await pcRef.current.createAnswer();
      await pcRef.current.setLocalDescription(answer);

      socket?.emit("answer-call", {
        callerId,
        signalData: answer,
        callId,
      });
      await apiClient.patch(CALL_STATUS_ROUTE, { callId, status: "accepted" });
    } catch (e) {
      console.log(e);
    }
  };

  const rejectCall = async () => {
    if (!incomingCall) return;
    socket?.emit("reject-call", {
      callerId: incomingCall.callerId,
      callId: incomingCall.callId,
    });
    if (incomingCall.callId) {
      await apiClient.patch(CALL_STATUS_ROUTE, {
        callId: incomingCall.callId,
        status: "rejected",
      });
    }
    setIncomingCall(null);
  };

  const endCall = async () => {
    if (activeCall) {
      socket?.emit("end-call", {
        targetId: activeCall.targetId,
        callId: activeCall.callId,
        status: "ended",
      });
      if (activeCall.callId) {
        await apiClient.patch(CALL_STATUS_ROUTE, {
          callId: activeCall.callId,
          status: "ended",
        });
      }
    }
    cleanup();
    setActiveCall(null);
  };

  const toggleMute = () => {
    const track = localStreamRef.current?.getAudioTracks()?.[0];
    if (track) {
      track.enabled = !track.enabled;
      setMuted(!track.enabled);
    }
  };

  return (
    <>
      <audio ref={remoteAudioRef} autoPlay />
      <AnimatePresence>
        {incomingCall && (
          <motion.div
            className="fixed inset-0 z-[200] flex items-center justify-center bg-background/80 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="glass-strong flex w-[min(360px,90vw)] flex-col items-center gap-6 rounded-3xl p-8 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/20 text-primary animate-pulse">
                {incomingCall.callType === "video" ? (
                  <Video className="h-8 w-8" />
                ) : (
                  <Phone className="h-8 w-8" />
                )}
              </div>
              <div>
                <h3 className="font-display text-xl font-semibold">
                  {t("incomingCall", lang)}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground capitalize">
                  {incomingCall.callType} call
                </p>
              </div>
              <div className="flex gap-4">
                <Button variant="destructive" size="lg" onClick={rejectCall}>
                  <PhoneOff className="h-5 w-5" />
                  {t("reject", lang)}
                </Button>
                <Button size="lg" onClick={acceptCall}>
                  <Phone className="h-5 w-5" />
                  {t("accept", lang)}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeCall && (
          <motion.div
            className="fixed inset-0 z-[190] flex flex-col items-center justify-center bg-background/90 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {activeCall.callType === "video" && (
              <div className="relative mb-8 w-full max-w-3xl px-4">
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="aspect-video w-full rounded-2xl bg-black object-cover"
                />
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="absolute bottom-4 right-8 h-28 w-40 rounded-xl border border-white/20 object-cover"
                />
              </div>
            )}
            {activeCall.callType === "voice" && (
              <div className="mb-8 flex h-28 w-28 items-center justify-center rounded-full bg-primary/20 text-primary">
                <Phone className="h-10 w-10" />
              </div>
            )}
            <p className="mb-6 text-sm text-muted-foreground capitalize">
              {activeCall.status === "ringing" ? "Calling…" : `${activeCall.callType} call`}
            </p>
            <div className="flex gap-4">
              <Button variant="secondary" size="icon" onClick={toggleMute} aria-label="Mute">
                {muted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </Button>
              <Button variant="destructive" size="lg" onClick={endCall}>
                <PhoneOff className="h-5 w-5" />
                {t("endCall", lang)}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default CallOverlay;
