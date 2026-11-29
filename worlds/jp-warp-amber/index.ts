import { defineRoom } from '@portalverse/core/portal/defineRoom';
import { mountWarpRoom } from '@portalverse/core/rooms/warpRoom';

export default defineRoom('jp-warp-amber', {
  mount: ctx => mountWarpRoom(ctx, '#efc276', 2),
});
