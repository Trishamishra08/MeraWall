import mongoose from 'mongoose';

const Counter = mongoose.model('Counter', new mongoose.Schema({ _id: String, value: Number }));

/** Atomic running number, so two requests can never get the same one. The first is 1001. */
export async function nextNumber(name) {
  const step = () => Counter.findOneAndUpdate(
    { _id: name },
    [{ $set: { value: { $add: [{ $ifNull: ['$value', 1000] }, 1] } } }],
    { upsert: true, returnDocument: 'after', updatePipeline: true },
  );
  // Two first-ever requests can race on the upsert; the loser simply retries.
  const counter = await step().catch((err) => (err.code === 11000 ? step() : Promise.reject(err)));
  return counter.value;
}
