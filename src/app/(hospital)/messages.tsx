import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  FileText,
  MessageSquare,
  Paperclip,
  Phone,
  PhoneIncoming,
  PhoneOutgoing,
  Send,
  ShieldCheck,
} from 'lucide-react-native';

import { ResponsiveShell } from '@/components/common/ResponsiveShell';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';

export default function HospitalMessagesScreen() {
  const {
    currentHospital,
    conversations,
    messages,
    callHistory,
    sendMessage,
    startAudioCall,
  } = usePadmaPath();

  const [tab, setTab] = useState<'chats' | 'calls'>('chats');
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const myConvs = useMemo(
    () => conversations.filter((c) => c.hospitalId === currentHospital.id),
    [conversations, currentHospital.id]
  );

  const activeConv = useMemo(
    () => myConvs.find((c) => c.id === selectedConvId) ?? myConvs[0] ?? null,
    [myConvs, selectedConvId]
  );

  const threadMessages = useMemo(
    () => (activeConv ? messages.filter((m) => m.conversationId === activeConv.id) : []),
    [messages, activeConv]
  );

  const myCalls = useMemo(
    () => callHistory.filter((c) => c.roleContext === 'hospital'),
    [callHistory]
  );

  const handleSend = () => {
    if (!activeConv || !draft.trim()) return;
    sendMessage(activeConv.id, draft);
    setDraft('');
  };

  return (
    <ResponsiveShell role="hospital">
      <ScreenHeader
        title="Hospital Communication"
        subtitle="In-app chat & audio calls • Doctor phone remains private"
      />

      <View style={styles.segmentRow}>
        <Pressable
          onPress={() => setTab('chats')}
          style={[styles.segBtn, tab === 'chats' && styles.segBtnActive]}
        >
          <MessageSquare
            size={15}
            color={tab === 'chats' ? PadmaColors.white : PadmaColors.textSecondary}
          />
          <Text style={[styles.segText, tab === 'chats' && styles.segTextActive]}>
            Discussions ({myConvs.length})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab('calls')}
          style={[styles.segBtn, tab === 'calls' && styles.segBtnActive]}
        >
          <Phone
            size={15}
            color={tab === 'calls' ? PadmaColors.white : PadmaColors.textSecondary}
          />
          <Text style={[styles.segText, tab === 'calls' && styles.segTextActive]}>
            Audio Calls ({myCalls.length})
          </Text>
        </Pressable>
      </View>

      {tab === 'calls' ? (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.privacyBanner}>
            <ShieldCheck size={16} color={PadmaColors.primaryTeal} />
            <Text style={styles.privacyText}>
              Audio-Only Bridge: Zero personal doctor phone numbers are exposed; no call recording in Stage 1.
            </Text>
          </View>
          {myCalls.map((call) => (
            <View key={call.id} style={[styles.callRow, Shadows.soft]}>
              <View style={styles.callIconBox}>
                {call.direction === 'Incoming' ? (
                  <PhoneIncoming size={18} color={PadmaColors.success} />
                ) : (
                  <PhoneOutgoing size={18} color={PadmaColors.primaryTeal} />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.callName}>{call.participantLabel}</Text>
                <Text style={styles.callMeta}>
                  {call.direction} • {call.durationLabel} • {call.timestamp}
                </Text>
              </View>
              <Badge label={call.mode} />
            </View>
          ))}
        </ScrollView>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {myConvs.length === 0 ? (
            <View style={{ padding: Spacing.base }}>
              <EmptyState
                icon={<MessageSquare size={28} color={PadmaColors.primaryTeal} />}
                title="No active discussions"
                description="Select Start Discussion on an applicant in your Sequential Queue to begin."
              />
            </View>
          ) : (
            <View style={{ flex: 1 }}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.convStrip}
                contentContainerStyle={styles.convStripContent}
              >
                {myConvs.map((conv) => {
                  const selected = activeConv?.id === conv.id;
                  return (
                    <Pressable
                      key={conv.id}
                      onPress={() => setSelectedConvId(conv.id)}
                      style={[styles.convChip, selected && styles.convChipActive]}
                    >
                      <Text
                        numberOfLines={1}
                        style={[styles.convChipTitle, selected && { color: PadmaColors.white }]}
                      >
                        {conv.doctorDisplayLabel}
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.convChipSub,
                          selected && { color: PadmaColors.lightGold },
                        ]}
                      >
                        {conv.vacancyTitle}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {activeConv ? (
                <View style={styles.chatContainer}>
                  <View style={styles.chatHeader}>
                    <View style={{ flex: 1 }}>
                      <Text numberOfLines={1} style={styles.chatTitle}>
                        {activeConv.doctorDisplayLabel}
                      </Text>
                      <Text numberOfLines={1} style={styles.chatSub}>
                        {activeConv.vacancyTitle} • Contact details private
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => startAudioCall(activeConv.id, 'Outgoing')}
                      style={styles.callBtn}
                    >
                      <Phone size={15} color={PadmaColors.deepTeal} />
                      <Text style={styles.callBtnText}>Start Audio Call</Text>
                    </Pressable>
                  </View>

                  <ScrollView contentContainerStyle={styles.messagesScroll}>
                    {threadMessages.map((msg) => {
                      const isMine = msg.senderRole === 'hospital';
                      return (
                        <View
                          key={msg.id}
                          style={[
                            styles.bubbleWrap,
                            isMine ? styles.bubbleRight : styles.bubbleLeft,
                          ]}
                        >
                          <View
                            style={[
                              styles.bubble,
                              isMine ? styles.bubbleMine : styles.bubbleTheirs,
                            ]}
                          >
                            <Text style={[styles.sender, isMine && { color: PadmaColors.lightGold }]}>
                              {msg.senderLabel}
                            </Text>
                            <Text style={[styles.msgBody, isMine && { color: PadmaColors.white }]}>
                              {msg.body}
                            </Text>
                            {msg.attachment ? (
                              <View style={styles.attachmentBox}>
                                <FileText size={15} color={PadmaColors.primaryTeal} />
                                <View style={{ flex: 1 }}>
                                  <Text numberOfLines={1} style={styles.attName}>
                                    {msg.attachment.name}
                                  </Text>
                                  <Text style={styles.attMeta}>
                                    {msg.attachment.kind} • {msg.attachment.sizeLabel}
                                  </Text>
                                </View>
                              </View>
                            ) : null}
                            <Text style={[styles.msgTime, isMine && { color: 'rgba(255,255,255,0.72)' }]}>
                              {msg.timestamp}
                            </Text>
                          </View>
                        </View>
                      );
                    })}
                  </ScrollView>

                  <View style={styles.composerBar}>
                    <Pressable
                      onPress={() =>
                        sendMessage(activeConv.id, 'Attached hospital shift schedule & role charter.', {
                          name: `${currentHospital.hospitalType.replace(/\s+/g, '_')}_${currentHospital.city}_Shift_Roster.pdf`,
                          sizeLabel: '510 KB',
                          kind: 'PDF',
                        })
                      }
                      style={styles.attachBtn}
                    >
                      <Paperclip size={18} color={PadmaColors.primaryTeal} />
                    </Pressable>
                    <TextInput
                      value={draft}
                      onChangeText={setDraft}
                      placeholder="Message candidate inside PadmaPath..."
                      placeholderTextColor={PadmaColors.textMuted}
                      style={styles.composerInput}
                    />
                    <Pressable onPress={handleSend} style={styles.sendBtn}>
                      <Send size={17} color={PadmaColors.white} />
                    </Pressable>
                  </View>
                </View>
              ) : null}
            </View>
          )}
        </KeyboardAvoidingView>
      )}
    </ResponsiveShell>
  );
}

const styles = StyleSheet.create({
  segmentRow: {
    flexDirection: 'row',
    marginHorizontal: Spacing.base,
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: 4,
    marginBottom: Spacing.sm,
  },
  segBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: Radius.sm,
  },
  segBtnActive: {
    backgroundColor: PadmaColors.primaryTeal,
  },
  segText: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    fontWeight: '700',
  },
  segTextActive: {
    color: PadmaColors.white,
  },
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxl,
  },
  privacyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: PadmaColors.tealSurface,
    borderWidth: 1,
    borderColor: PadmaColors.borderStrong,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  privacyText: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    flex: 1,
  },
  callRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  callIconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callName: {
    ...Typography.bodySemiBold,
    color: PadmaColors.textPrimary,
    fontSize: 14,
  },
  callMeta: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
  convStrip: {
    maxHeight: 68,
    marginBottom: Spacing.xs,
  },
  convStripContent: {
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
  },
  convChip: {
    width: 220,
    backgroundColor: PadmaColors.white,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    borderRadius: Radius.md,
    padding: Spacing.sm,
  },
  convChipActive: {
    backgroundColor: PadmaColors.primaryTeal,
    borderColor: PadmaColors.primaryTeal,
  },
  convChipTitle: {
    ...Typography.caption,
    color: PadmaColors.textPrimary,
    fontWeight: '700',
  },
  convChipSub: {
    ...Typography.micro,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
  chatContainer: {
    flex: 1,
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    overflow: 'hidden',
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    backgroundColor: PadmaColors.tealSurface,
    borderBottomWidth: 1,
    borderBottomColor: PadmaColors.border,
    gap: Spacing.sm,
  },
  chatTitle: {
    ...Typography.bodySemiBold,
    color: PadmaColors.textPrimary,
    fontSize: 14,
  },
  chatSub: {
    ...Typography.micro,
    color: PadmaColors.primaryTeal,
    marginTop: 2,
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.gold,
  },
  callBtnText: {
    ...Typography.small,
    color: PadmaColors.deepTeal,
    fontWeight: '700',
  },
  messagesScroll: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  bubbleWrap: {
    flexDirection: 'row',
  },
  bubbleLeft: {
    justifyContent: 'flex-start',
  },
  bubbleRight: {
    justifyContent: 'flex-end',
  },
  bubble: {
    maxWidth: '82%',
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  bubbleTheirs: {
    backgroundColor: PadmaColors.background,
    borderWidth: 1,
    borderColor: PadmaColors.border,
  },
  bubbleMine: {
    backgroundColor: PadmaColors.primaryTeal,
  },
  sender: {
    ...Typography.micro,
    color: PadmaColors.primaryTeal,
    marginBottom: 4,
  },
  msgBody: {
    ...Typography.body,
    color: PadmaColors.textPrimary,
    fontSize: 14,
    lineHeight: 20,
  },
  attachmentBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.sm,
    marginTop: Spacing.sm,
  },
  attName: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
    fontWeight: '600',
  },
  attMeta: {
    ...Typography.micro,
    color: PadmaColors.textSecondary,
  },
  msgTime: {
    ...Typography.micro,
    color: PadmaColors.textMuted,
    marginTop: 5,
    alignSelf: 'flex-end',
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.border,
    backgroundColor: PadmaColors.white,
  },
  attachBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.tealSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  composerInput: {
    flex: 1,
    height: 40,
    backgroundColor: PadmaColors.background,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    ...Typography.body,
    fontSize: 14,
    color: PadmaColors.textPrimary,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.primaryTeal,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
