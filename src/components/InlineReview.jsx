
import { useState, useEffect } from 'react';
import { reviewService } from '@/lib/services/reviewService';
import { toast } from 'sonner';

// Pass existingReview if present (for edit)
export default function InlineReview({ productId, userId, orderItemId, existingReview, disabled, onReviewSubmitted }) {
  const [rating, setRating] = useState(existingReview ? existingReview.rating : 0);
  // Only use 'comment' field
  const [comment, setComment] = useState(existingReview ? (typeof existingReview.comment === 'string' ? existingReview.comment : '') : '');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (existingReview) {
      setRating(existingReview.rating);
      setComment(typeof existingReview.comment === 'string' ? existingReview.comment : '');
    } else {
      setRating(0);
      setComment('');
    }
  }, [existingReview]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) {
      toast.error('Please select a rating.');
      return;
    }
    setSubmitting(true);
    try {
      if (existingReview && existingReview.id) {
        await reviewService.updateReview(existingReview.id, {
          user_id: userId,
          rating,
          comment,
        });
        toast.success('Review updated!');
      } else {
        await reviewService.addProductReview(productId, {
          user_id: userId,
          product_id: productId,
          order_item_id: orderItemId,
          rating,
          comment,
        });
        toast.success('Review submitted!');
      }
      if (onReviewSubmitted) onReviewSubmitted();
    } catch (err) {
      // Try to show backend error message if available
      let msg = 'Failed to submit review';
      if (err?.response?.data?.message) {
        msg = err.response.data.message;
      } else if (err?.message) {
        msg = err.message;
      }
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-3">
      {existingReview && (
        <div className="text-sm text-green-600 dark:text-green-400 font-medium">
          ✓ You have reviewed this product
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Rating
          </label>
          <div className="flex items-center gap-1">
            {[1,2,3,4,5].map(star => (
              <button
                key={star}
                type="button"
                className={`text-2xl transition-colors ${
                  star <= rating ? 'text-yellow-400 hover:text-yellow-500' : 'text-gray-300 hover:text-gray-400'
                }`}
                onClick={() => setRating(star)}
                disabled={submitting || disabled}
                aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
              >
                ★
              </button>
            ))}
            {rating > 0 && (
              <span className="ml-2 text-sm text-gray-500">
                {rating} out of 5 stars
              </span>
            )}
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Comment (optional)
          </label>
          <textarea
            className="w-full border border-gray-300 dark:border-gray-600 rounded-md p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            placeholder="Share your experience with this product..."
            value={comment}
            onChange={e => setComment(e.target.value)}
            rows={3}
            disabled={submitting || disabled}
          />
        </div>
        
        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
          disabled={submitting || disabled || !rating}
        >
          {submitting ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              {existingReview ? 'Updating...' : 'Submitting...'}
            </span>
          ) : (
            existingReview ? 'Update Review' : 'Submit Review'
          )}
        </button>
      </form>
    </div>
  );
}
