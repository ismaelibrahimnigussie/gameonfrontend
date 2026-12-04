import SessionAPI from '../../../../api/modules/sessions.api';
import { unwrapData } from '../../../../lib/http';
import {
  endSessionPayment,
  paymentRequestBody,
  queueRoundPayment,
  reviewQueuedPayment,
  sameId,
  sessionKey,
  unpaidPlayerRounds,
  unpaidRounds,
} from './sessionRules';

export function createPaymentActions(kit) {
  const {
    sessions,
    modal,
    setModal,
    setFormError,
    showToast,
    updateSessionState,
    closeModal,
    requireVerified,
    warn,
    runFormSubmit,
  } = kit;

  const handleEndSession = async (sessionId, { skipPayment = false, prepaid = false } = {}) => {
    if (!requireVerified()) return;
    const session = sessions.find((item) => sameId(sessionKey(item), sessionId));
    if (!session) return showToast('Session not found', 'error');
    if (skipPayment) {
      return runFormSubmit(async () => {
        updateSessionState(unwrapData(await SessionAPI.requestEndZoneSession(sessionId)));
        showToast('Session is awaiting payment confirmation');
      }, 'Failed to end session');
      return;
    }
    if (session.awaiting_payment) {
      if (unpaidPlayerRounds(session).length > 0) {
        return warn('Record all unpaid player-rounds from the Payment tab before finishing this session');
      }
      await runFormSubmit(async () => {
        updateSessionState(unwrapData(await SessionAPI.endZoneSession(sessionId, {})));
        showToast('Payment confirmed and session finished');
      }, 'Failed to finish session');
      return;
    }
    if (prepaid) {
      setFormError('');
      return runFormSubmit(async () => {
        updateSessionState(unwrapData(await SessionAPI.endZoneSession(sessionId, {})));
        showToast('Prepaid session ended');
      }, 'Failed to end prepaid session');
    }
    setFormError('');
    setModal({ type: 'session-payment', data: endSessionPayment(session) });
  };

  const handlePayPlayerRounds = (session, playerOverride = null, keepSelectionOpen = false, roundsOverride = null, finalizeSession = false) => {
    const rounds = roundsOverride || unpaidRounds(session);
    if (!rounds.length) return warn('This player has no unpaid rounds');
    setFormError('');
    setModal((prev) => queueRoundPayment(prev, session, rounds, playerOverride, keepSelectionOpen, finalizeSession) || prev);
  };

  const handlePayUnpaidSession = (session) => {
    if (!requireVerified()) return;
    const outstanding = unpaidPlayerRounds(session);
    if (!outstanding.length) return warn('This session has no unpaid player-rounds');
    setFormError('');
    for (const entry of outstanding) {
      handlePayPlayerRounds(
        { ...session, player_id: entry.player.player_id },
        entry.player,
        false,
        entry.rounds,
        Boolean(session.awaiting_payment)
      );
    }
  };

  const proceedToPlayerPayment = () => {
    setModal((prev) => {
      const next = reviewQueuedPayment(prev);
      if (!next) setFormError('Select at least one player to pay');
      return next || prev;
    });
  };

  const confirmEndSessionPayment = async () => {
    const payment = modal.data;
    const entries = payment?.action === 'player-rounds'
      ? (payment.payment_entries?.length ? payment.payment_entries : [payment])
      : [];
    const playId = sessionKey(payment?.session);
    if ((!playId && entries.length === 0) || !payment?.payment_amount || !payment?.payment_method) {
      return setFormError('Payment amount and method are required');
    }

    const body = paymentRequestBody(payment);
    await runFormSubmit(async () => {
      if (payment.action === 'player-rounds') {
        for (const entry of entries) {
          updateSessionState(unwrapData(await SessionAPI.payZonePlayerRounds(sessionKey(entry.session), {
            ...body,
            player_id: entry.player_id,
            round_numbers: entry.round_numbers,
            payment_amount: entry.amount,
          })));
        }
        if (payment.finalize_session) {
          updateSessionState(unwrapData(await SessionAPI.endZoneSession(sessionKey(entries[0].session), {})));
        }
      } else {
        const request = payment.action === 'pay' ? SessionAPI.addZonePayment : SessionAPI.endZoneSession;
        updateSessionState(unwrapData(await request(playId, body)));
      }
      closeModal();
      showToast(payment.finalize_session ? 'Payment recorded and session finished' : payment.action === 'pay' || payment.action === 'player-rounds' ? 'Payment recorded' : 'Session ended');
    }, 'Failed to end session');
  };

  return {
    handleEndSession,
    handlePayPlayerRounds,
    handlePayUnpaidSession,
    proceedToPlayerPayment,
    confirmEndSessionPayment,
  };
}
