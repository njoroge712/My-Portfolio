/* Contact: hand the message to the visitor's email app; footer year */
{
$('#yr').textContent=new Date().getFullYear();

$('#form').addEventListener('submit',e=>{e.preventDefault();
  const n=$('#fname').value.trim(),m=$('#fmsg').value.trim(),from=$('#femail').value.trim();
  const body=`${m}\n\n— ${n}${from?' ('+from+')':''}`;
  location.href=`mailto:jmuroki712@gmail.com?subject=${encodeURIComponent('Portfolio message from '+(n||'a visitor'))}&body=${encodeURIComponent(body)}`;
  $('#msg').textContent=`Thanks, ${n||'friend'} — your email app should open with the message ready to send. If it doesn’t, write to jmuroki712@gmail.com.`;
});
}
