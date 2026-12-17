import PassQR from '../common/PassQR';

export default function QRCodeTicket() {
  return <PassQR kind="meal" title="Meal pass" empty="Pass unavailable" />;
}