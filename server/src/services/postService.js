/**
 * Post Service placeholder for Phase 4/5 post creation and feed aggregation pipelines.
 */
export const createNewPost = async (_authorId, _content, _mediaUrls) => {
  // TODO: Phase 4 - Create post document in MongoDB
  throw new Error('createNewPost service not implemented in Phase 1');
};

export const buildFeedPipeline = async (_userId, _cursor, _limit) => {
  // TODO: Phase 5 - Build cursor-based pagination aggregation pipeline
  throw new Error('buildFeedPipeline service not implemented in Phase 1');
};
