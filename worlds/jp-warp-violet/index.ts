import { defineRoom } from '@portalverse/core/portal/defineRoom';
import { mountWarpRoom } from '@portalverse/core/rooms/warpRoom';

export default defineRoom('jp-warp-violet', {
  mount: ctx => mountWarpRoom(ctx, '#bca1ef', 3),
});
