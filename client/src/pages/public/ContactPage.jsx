import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Mail } from 'lucide-react';
import FormInput from '../../components/ui/FormInput';
import FormTextarea from '../../components/ui/FormTextarea';
import contactService from '../../services/contactService';

const ContactPage = () => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await contactService.submit(data);
      toast.success('Message sent! We will get back to you soon.');
      reset();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to send message.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <Mail className="mx-auto h-8 w-8 text-brand-600" />
        <h1 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">Contact Us</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">We'd love to hear from you.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card mt-8 space-y-4 p-6">
        <FormInput label="Name" error={errors.name?.message} {...register('name', { required: 'Required' })} />
        <FormInput label="Email" type="email" error={errors.email?.message} {...register('email', { required: 'Required' })} />
        <FormInput label="Subject" {...register('subject')} />
        <FormTextarea label="Message" error={errors.message?.message} {...register('message', { required: 'Required' })} />
        <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Sending...' : 'Send Message'}</button>
      </form>
    </div>
  );
};

export default ContactPage;
