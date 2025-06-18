SELECT 
DATE(paidDate) AS month, 
FORMAT(SUM(amountPaid),0) AS PaidAmount FROM collection
group by  DATE(paidDate);


