import './config/env';
import { Env } from './config/env';
import app from './app';

const PORT = Env.PORT;

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server running on port ${PORT}`);
});