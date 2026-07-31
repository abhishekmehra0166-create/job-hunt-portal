import { useEffect, useState } from 'react';
import faqService from '../../services/faqService';
import Skeleton from '../../components/ui/Skeleton';

const FaqPage = () => {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    faqService.list().then(({ data }) => setFaqs(data.data)).catch(() => setFaqs([])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-center text-2xl font-bold text-gray-900 dark:text-white">Frequently Asked Questions</h1>
      {loading ? (
        <div className="mt-8 space-y-3">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
      ) : (
        <div className="mt-8 space-y-3">
          {faqs.map((f) => (
            <div key={f._id} className="card p-4">
              <button onClick={() => setOpenId(openId === f._id ? null : f._id)} className="w-full text-left font-medium text-gray-900 dark:text-white">
                {f.question}
              </button>
              {openId === f._id && <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{f.answer}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FaqPage;
