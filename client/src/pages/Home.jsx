import React from 'react';
import FeedContainer from '../components/feed/FeedContainer.jsx';

/**
 * Primary Landing & Home Feed view for ConnectSphere.
 */
const Home = ({ apiStatus }) => {
  return (
    <div className="space-y-6 animate-fadeIn">
      <FeedContainer apiStatus={apiStatus} />
    </div>
  );
};

export default Home;
