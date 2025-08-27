const serverUrl = 'http://localhost:8080'; // For local testing
     // const serverUrl = 'https://wk09asg-server.onrender.com'; // For deployment

     const form = document.getElementById('review-form');
     const messageList = document.getElementById('message-list');
     const deleteButton = document.getElementById('delete-button');

     async function fetchReviews() {
       try {
         const response = await fetch(`${serverUrl}/reviews`);
         if (!response.ok) throw new Error('Network response was not ok');
         const data = await response.json();
         messageList.innerHTML = '';
         data.forEach(review => {
           const li = document.createElement('li');
           const shortText = review.review_text.split(' ').slice(0, 5).join(' ') + '...';
           li.innerHTML = `
             <span class="stars">${'★'.repeat(review.stars)}</span>
             <span class="property">${review.properties.property_name}</span>
             <span class="review-text" data-full="${review.review_text}" data-id="${review.id}">${shortText}</span>
           `;
           li.querySelector('.review-text').addEventListener('click', () => {
             const span = li.querySelector('.review-text');
             span.textContent = span.dataset.full;
           });
           messageList.appendChild(li);
         });
       } catch (error) {
         console.error('Error fetching reviews:', error);
         messageList.innerHTML = '<li>Error loading reviews</li>';
       }
     }

     form.addEventListener('submit', async (e) => {
       e.preventDefault();
       const stayDate = document.getElementById('stay-date').value;
       const guestName = document.getElementById('guest-name').value;
       const propertyId = document.getElementById('property-id').value;
       const stars = parseInt(document.getElementById('stars').value);
       const reviewText = document.getElementById('review-text').value;
       const reviewPassword = document.getElementById('review-password').value;
       const guestId = 'example-guest-id'; // For simplicity; in real app, from auth or input
       try {
         const response = await fetch(`${serverUrl}/reviews`, {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({ stay_date: stayDate, guest_name: guestName, property_id: propertyId, stars, review_text: reviewText, review_password: reviewPassword, guest_id: guestId })
         });
         if (!response.ok) throw new Error('Network response was not ok');
         await response.json();
         fetchReviews();
       } catch (error) {
         console.error('Error submitting review:', error);
         messageList.innerHTML = '<li>Error submitting review</li>';
       }
     });

     deleteButton.addEventListener('click', async () => {
       const id = document.getElementById('delete-id').value;
       const reviewPassword = document.getElementById('delete-password').value;
       try {
         const response = await fetch(`${serverUrl}/reviews/${id}`, {
           method: 'DELETE',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({ review_password: reviewPassword })
         });
         if (!response.ok) throw new Error('Network response was not ok');
         await response.json();
         fetchReviews();
       } catch (error) {
         console.error('Error deleting review:', error);
         messageList.innerHTML = '<li>Error deleting review</li>';
       }
     });

     fetchReviews();