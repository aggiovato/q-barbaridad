const TIME = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit' });

/** A moment as the shop reads it on a list: «10:42». */
export const formatTime = (at: number) => TIME.format(at);
