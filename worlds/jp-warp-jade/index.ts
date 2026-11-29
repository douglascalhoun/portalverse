import { defineRoom } from '@portalverse/core/portal/defineRoom';
import { mountWarpRoom } from '@portalverse/core/rooms/warpRoom';

export default defineRoom('jp-warp-jade', {
  mount: ctx => mountWarpRoom(ctx, '#70dfbd', 1),
});
