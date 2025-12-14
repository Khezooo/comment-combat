import { GameContainer } from '@/components/game/GameContainer';
import { Helmet } from 'react-helmet';

const Index = () => {
  return (
    <>
      <Helmet>
        <title>Comment Guardian - Fight Toxic Comments Game</title>
        <meta name="description" content="A social media themed game where you fight toxic comments and protect content creators from online negativity." />
      </Helmet>
      <GameContainer />
    </>
  );
};

export default Index;
