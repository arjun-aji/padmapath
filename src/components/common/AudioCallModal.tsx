import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Mic, MicOff, Phone, PhoneOff, ShieldCheck, Volume2 } from 'lucide-react-native';

import { usePadmaPath } from '@/context/PadmaPathContext';
import { PadmaColors, Radius, Spacing, Typography } from '@/theme/tokens';
import { PadmaLogo } from './PadmaLogo';

/**
 * Stage 1 Mock Audio-Only Call Screen.
 * Explicitly audio-only (no video, no call recording, no personal phone numbers displayed).
 */
export function AudioCallModal() {
  const { activeCall, endAudioCall } = usePadmaPath();
  const [phase, setPhase] = useState<'ringing' | 'connected'>('ringing');
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);

  useEffect(() => {
    if (!activeCall) {
      setPhase('ringing');
      setSeconds(0);
      setMuted(false);
      setSpeaker(false);
      return;
    }
    if (activeCall.direction === 'Outgoing') {
      const t = setTimeout(() => setPhase('connected'), 1400);
      return () => clearTimeout(t);
    }
    setPhase('ringing');
  }, [activeCall]);

  useEffect(() => {
    if (phase !== 'connected' || !activeCall) return;
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [phase, activeCall]);

  if (!activeCall) return null;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleHangup = () => {
    endAudioCall(phase === 'connected' ? formatTimer(seconds) : 'No answer');
  };

  return (
    <Modal visible={Boolean(activeCall)} animationType="slide" presentationStyle="fullScreen">
      <SafeAreaView style={styles.container}>
        <View style={styles.topBanner}>
          <PadmaLogo variant="emblem" width={38} height={34} />
          <View style={styles.privacyPill}>
            <ShieldCheck size={14} color={PadmaColors.lightGold} />
            <Text style={styles.privacyText}>
              Audio-Only In-App Call • Phone Numbers Private
            </Text>
          </View>
        </View>

        <View style={styles.centerBlock}>
          <View style={styles.avatarRing}>
            <View style={styles.avatarInner}>
              <Text style={styles.avatarLetters}>
                {activeCall.participantLabel.slice(0, 2).toUpperCase()}
              </Text>
            </View>
          </View>

          <Text style={styles.callDirection}>
            {activeCall.direction === 'Incoming'
              ? 'Incoming PadmaPath Audio Call'
              : 'PadmaPath Audio Call'}
          </Text>
          <Text style={styles.participant}>{activeCall.participantLabel}</Text>
          <Text style={styles.statusText}>
            {phase === 'ringing'
              ? activeCall.direction === 'Incoming'
                ? 'Ringing...'
                : 'Connecting audio bridge...'
              : formatTimer(seconds)}
          </Text>

          <View style={styles.scopeNotice}>
            <Text style={styles.scopeText}>
              Stage 1 Simulated Audio • No Video • No Call Recording
            </Text>
          </View>
        </View>

        <View style={styles.controlsWrap}>
          {phase === 'ringing' && activeCall.direction === 'Incoming' ? (
            <View style={styles.incomingRow}>
              <Pressable onPress={handleHangup} style={[styles.roundBtn, styles.declineBtn]}>
                <PhoneOff size={24} color={PadmaColors.white} />
                <Text style={styles.btnLabel}>Decline</Text>
              </Pressable>
              <Pressable
                onPress={() => setPhase('connected')}
                style={[styles.roundBtn, styles.acceptBtn]}
              >
                <Phone size={24} color={PadmaColors.white} />
                <Text style={styles.btnLabel}>Accept Audio</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.activeControlsRow}>
              <Pressable
                onPress={() => setMuted((m) => !m)}
                style={[styles.toolBtn, muted && styles.toolBtnActive]}
              >
                {muted ? (
                  <MicOff size={22} color={PadmaColors.deepTeal} />
                ) : (
                  <Mic size={22} color={PadmaColors.white} />
                )}
                <Text style={[styles.toolLabel, muted && { color: PadmaColors.deepTeal }]}>
                  {muted ? 'Unmute' : 'Mute'}
                </Text>
              </Pressable>

              <Pressable onPress={handleHangup} style={styles.hangupBtn}>
                <PhoneOff size={26} color={PadmaColors.white} />
              </Pressable>

              <Pressable
                onPress={() => setSpeaker((s) => !s)}
                style={[styles.toolBtn, speaker && styles.toolBtnActive]}
              >
                <Volume2
                  size={22}
                  color={speaker ? PadmaColors.deepTeal : PadmaColors.white}
                />
                <Text style={[styles.toolLabel, speaker && { color: PadmaColors.deepTeal }]}>
                  Speaker
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: PadmaColors.deepTeal,
    justifyContent: 'space-between',
    padding: Spacing.lg,
  },
  topBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  privacyPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(212,177,95,0.35)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.pill,
  },
  privacyText: {
    ...Typography.small,
    color: PadmaColors.lightGold,
    fontWeight: '600',
    flexShrink: 1,
  },
  centerBlock: {
    alignItems: 'center',
  },
  avatarRing: {
    width: 128,
    height: 128,
    borderRadius: 64,
    borderWidth: 2,
    borderColor: PadmaColors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(212,177,95,0.12)',
    marginBottom: Spacing.lg,
  },
  avatarInner: {
    width: 98,
    height: 98,
    borderRadius: 49,
    backgroundColor: PadmaColors.primaryTeal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetters: {
    ...Typography.hero,
    color: PadmaColors.gold,
  },
  callDirection: {
    ...Typography.caption,
    color: PadmaColors.lightGold,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  participant: {
    ...Typography.h1,
    color: PadmaColors.white,
    textAlign: 'center',
    marginTop: 8,
  },
  statusText: {
    ...Typography.h2,
    color: PadmaColors.gold,
    marginTop: Spacing.sm,
  },
  scopeNotice: {
    marginTop: Spacing.lg,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  scopeText: {
    ...Typography.micro,
    color: 'rgba(255,255,255,0.75)',
  },
  controlsWrap: {
    paddingBottom: Spacing.lg,
  },
  incomingRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  roundBtn: {
    width: 120,
    paddingVertical: Spacing.base,
    borderRadius: Radius.xl,
    alignItems: 'center',
    gap: 6,
  },
  declineBtn: {
    backgroundColor: PadmaColors.error,
  },
  acceptBtn: {
    backgroundColor: PadmaColors.success,
  },
  btnLabel: {
    ...Typography.caption,
    color: PadmaColors.white,
    fontWeight: '700',
  },
  activeControlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  toolBtn: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  toolBtnActive: {
    backgroundColor: PadmaColors.lightGold,
  },
  toolLabel: {
    ...Typography.micro,
    color: PadmaColors.white,
  },
  hangupBtn: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: PadmaColors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
